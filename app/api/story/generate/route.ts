import { NextResponse } from "next/server";
import OpenAI from "openai";
import { StoryRepository } from "@/repositories/StoryRepository";

const client = new OpenAI({
  apiKey: process.env["OPENAI_TOKEN"], // This is the default and can be omitted
});

export const POST = async (req: Request) => {
  const data = await req.json();
  console.log("POST");
  console.log(data);

  const storyDB = new StoryRepository();

  //console.log("Get settings obj");
  const openAImodel = "gpt-4o-mini";
  console.log(openAImodel);
  const settingsObj = await storyDB.getStoryPrompts(openAImodel);
  console.log("Settings");
  console.log(settingsObj);
  const storyUuid = data.uuid;
  //console.log(settingsObj);

  let initialOpenAIPrompt = settingsObj[0].initialOpenAIPrompt;

  initialOpenAIPrompt = initialOpenAIPrompt.replace("[[GENDER]]", data.gender);
  initialOpenAIPrompt = initialOpenAIPrompt.replace("[[AGE]]", data.age);
  initialOpenAIPrompt = initialOpenAIPrompt.replace("[[PROMPT]]", data.prompt);
  initialOpenAIPrompt = initialOpenAIPrompt.replace(
    "[[PARENTGOAL]]",
    data.parentGoal
  );
  initialOpenAIPrompt = initialOpenAIPrompt.replace("[[TITLE]]", data.title);

  //console.log(initialOpenAIPrompt);

  const storyDataCompletion = await client.chat.completions.create({
    messages: [
      {
        role: "system",
        content: settingsObj[0].initialSystemPrompt,
      },
      { role: "user", content: initialOpenAIPrompt },
    ],
    model: openAImodel,
  });

  const storyData = processResponse(
    storyDataCompletion.choices[0].message.content as string
  );
  //console.log(storyData);

  let storyGenPrompt = settingsObj[0].storyGenPrompt as string;

  storyGenPrompt = storyGenPrompt.replace("[[AGE]]", data.age);
  storyGenPrompt = storyGenPrompt.replace("[[GENDER]]", data.gender);
  storyGenPrompt = storyGenPrompt.replace("[[PARENTGOAL]]", data.parentGoal);
  storyGenPrompt = storyGenPrompt.replace("[[TITLE]]", data.title);

  // console.log("Initial Prompt");
  // console.log(storyGenPrompt);

  const storyDataItems = storyGenPrompt.match(/{{(.*?)}}/g);
  storyDataItems?.forEach((item: string) => {
    const itemKey = item.slice(2, -2);
    storyGenPrompt = storyGenPrompt.replace(item, storyData[itemKey]);
  });

  // console.log("Processed Prompt");
  // console.log(storyGenPrompt);

  const storyBodyCompletion = await client.chat.completions.create({
    messages: [
      {
        role: "system",
        content: settingsObj[0].storyGenSystemPrompt,
      },
      { role: "user", content: storyGenPrompt },
    ],
    model: openAImodel,
  });

  // console.log("Story body completion");
  // console.log(storyBodyCompletion);
  // console.log("Choices");
  // console.log(storyBodyCompletion.choices[0]);

  console.log("Message");
  console.log(storyBodyCompletion.choices[0].message);

  const pages = processPages(
    storyBodyCompletion.choices[0].message.content as string
  );

  let pagesObjArr: {
    [key: number]: {
      "Page Number": number;
      url: string;
      text: string;
      "Story Text": string;
      Title: string;
    };
  } = {};
  console.log("Pages");
  console.log(pages);

  if (pages["NaN"]) {
    return NextResponse.json(
      { message: "error", error: pages["NaN"] },
      { status: 400 }
    );
  }
  const imagePromptPromises = Object.keys(pages).map((pageNum) => {
    //console.log(pageNum);
    const intPageNum = parseInt(pageNum, 10);

    pagesObjArr[intPageNum] = {
      "Page Number": intPageNum,
      url: "",
      text: "",
      "Story Text": pages[intPageNum],
      Title: "",
    };

    let pagePrompt = settingsObj[0].pagePrompt;
    // console.log("Initial Page Prompt");
    // console.log(pagePrompt);

    pagePrompt = pagePrompt.replace("[[PAGENUM]]", pageNum);
    pagePrompt = pagePrompt.replace("[[STORYPAGE]]", pages[intPageNum]);
    pagePrompt = pagePrompt.replace("[[AGE]]", data.age);

    const storyDataItems = pagePrompt.match(/{{(.*?)}}/g);
    storyDataItems.forEach((item: any) => {
      const itemKey = item.slice(2, -2);
      // console.log(itemKey);
      // console.log(storyData[itemKey]);
      pagePrompt = pagePrompt.replace(item, storyData[itemKey]);
    });
    //console.log("Processed Page Prompt");
    //console.log(pagePrompt);

    return client.chat.completions.create({
      messages: [
        {
          role: "system",
          content: settingsObj[0].pageSystemPrompt,
        },
        { role: "user", content: pagePrompt },
      ],
      model: openAImodel,
    });
  });

  const imagePrompts = await Promise.all(imagePromptPromises);

  // console.log("Image Prompts done");
  // console.log(imagePrompts);
  // console.log(pagesObjArr);

  Object.keys(imagePrompts).forEach((index) => {
    const prompt = imagePrompts[index as any];
    const pageNum = parseInt(index, 10) + 1;
    pagesObjArr[pageNum].text = prompt.choices[0].message.content as string;
  });

  //await storyDB.addStory(data, pagesObjArr, null);

  const generationIds: {}[] = [];
  const imageGenerationPromises = Object.keys(imagePrompts).map((index) => {
    const prompt = imagePrompts[index as any];
    const pageNum = parseInt(index, 10) + 1;
    console.log(pageNum);
    pagesObjArr[pageNum].text = prompt.choices[0].message.content as string;

    const leoPrompt = settingsObj[0].imagePrompt.replace(
      "[[IMGPROMPT]]",
      prompt.choices[0].message.content
    );

    const leonardoPromptObj = {
      height: parseInt(settingsObj[0].leonardheight, 10),
      modelId: settingsObj[0].leonardomodel,
      num_images: 1,
      presetStyle: "LEONARDO",
      prompt: leoPrompt,
      negative_prompt: settingsObj[0].imageNegPrompt,
      width: parseInt(settingsObj[0].leonardwidth, 10),
      elements: settingsObj[0].leonardoelements,
    };
    console.log(leonardoPromptObj);
    const leoAPIKey = "d88aa50d-fcaa-493f-abf0-47fdb60d732b";
    const options = {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        authorization: `Bearer ${leoAPIKey}`,
      },
      body: JSON.stringify(leonardoPromptObj),
    };
    return fetch("https://cloud.leonardo.ai/api/rest/v1/generations", options)
      .then((response) => response.json())
      .then((response) => {
        //console.log(response);
        // storyDB.updateGenerationId(
        //   response.sdGenerationJob.generationId,
        //   storyUuid,
        //   pageNum
        // );
        pagesObjArr[pageNum].url = response.sdGenerationJob.generationId;
        generationIds.push({ index: index, response: response });
      })
      .catch((err) => console.error(err));
  });

  const imagePromptResponses = await Promise.all(imageGenerationPromises);
  //console.log(generationIds);

  await storyDB.addStory(data, pagesObjArr, null);

  return NextResponse.json(
    { message: "success", storyUuid: data.uuid },
    { status: 200 }
  );
};

const processPages = (content: string) => {
  const pages = content.split("|");
  let pageObj: { [key: number]: string } = {};
  pages.forEach((page) => {
    if (page) {
      let bits = page.split(":");
      let pageNum = parseInt(bits[0].substring(5), 10);
      if (isNaN(pageNum)) {
        if (!isNaN(parseInt(bits[1], 10))) {
          pageNum = parseInt(bits[1], 10);
        }
      }
      const pageText = bits[bits.length - 1].trim();
      if (typeof pageNum === "number") {
        if (pageText) pageObj[pageNum] = pageText;
      }
    }
  });
  return pageObj;
};

const processResponse = (content: string) => {
  const lines = content.split("\n");
  let dataObj: { [key: string]: string } = {};
  lines.forEach((line) => {
    if (line) {
      let bits = line.split(": ");
      dataObj[bits[0]] = bits[1];
    }
  });

  return dataObj;
};
