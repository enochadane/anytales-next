import { NextResponse } from "next/server";
import OpenAI from "openai";
import { StoryRepository } from "@/repositories/StoryRepository";
import StoryService from "@/services/StoryService";
const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");

const s3Bucket = new S3Client({
  region: "us-west-2",
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
  },
});

const client = new OpenAI({
  apiKey: process.env["OPENAI_TOKEN"], // This is the default and can be omitted
});

const storyDB = new StoryRepository();
const openAImodel = "gpt-4o-mini";

let pagesObjArr: {
  [key: number]: {
    "Page Number": number;
    url: string;
    text: string;
    "Story Text": string;
    Title: string;
  };
} = {};

const generateStoryAsync = async (data: any) => {
  const settingsObj = await storyDB.getStoryPrompts(openAImodel);
  const storyUuid = data.uuid;

  const s3data = new PutObjectCommand({
    Bucket: "anytales-movie-dev",
    Key: `tasks/createStory/${storyUuid}.json`,
    Body: JSON.stringify({
      generator: "story",
      data: data,
      settings: settingsObj[0],
    }),
    ContentEncoding: "base64",
  });
  // console.log(`Send ${photoResults.objects[i].headerInfo.contentId}`)
  // console.log(s3data)
  try {
    await s3Bucket.send(s3data);
    //console.log("Response obtained", s3data);
  } catch (err) {
    console.error("Error in uploading to S3 bucket", err);
    throw err;
  }

  return;
  /*
  console.log(`Settings: ${JSON.stringify(settingsObj)}`);
  console.log(`Initial Data: ${JSON.stringify(data)}`);
  let initialOpenAIPrompt = processPrompt(
    settingsObj[0].initialOpenAIPrompt,
    data,
    null
  );

  console.log(initialOpenAIPrompt);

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

  console.log(`Story Data: ${JSON.stringify(storyData)}`);

  let storyGenPrompt = processPrompt(
    settingsObj[0].storyGenPrompt as string,
    data,
    storyData
  );

  console.log(`Story Prompt: ${storyGenPrompt}`);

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

  console.log(`Story body completion: ${JSON.stringify(storyBodyCompletion)}`);

  const pages = processPages(
    storyBodyCompletion.choices[0].message.content as string
  );
  console.log(`Pages: ${JSON.stringify(pages)}`);
  /*
  const pageTextPromises = Object.keys(pages).map((pageNum) => {
    const intPageNum = parseInt(pageNum, 10);

    pagesObjArr[intPageNum] = {
      "Page Number": intPageNum,
      url: "",
      text: "",
      "Story Text": pages[intPageNum],
      Title: "",
    };

    data["pageNum"] = pageNum;
    data["storyPage"] = pages[intPageNum];

    let pagePrompt = processPrompt(settingsObj[0].pagePrompt, data, storyData);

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

  const pageTexts = await Promise.all(pageTextPromises);

  Object.keys(pageTexts).forEach((index) => {
    const prompt = pageTexts[index as any];
    const pageNum = parseInt(index, 10) + 1;
    pagesObjArr[pageNum].text = prompt.choices[0].message.content as string;
  });
  */

  return pagesObjArr;
};

export const POST = async (req: Request) => {
  const data = await req.json();
  console.log(`story/generate POST: ${JSON.stringify(data)}`);

  const userUuid = data.userUuid;
  let totalStoriesLeft = await StoryService.getTotalStoriesLeft(userUuid);
  const hasUsedFreeStory = await StoryService.hasUsedFreeStory(userUuid);

  if (!hasUsedFreeStory) {
    totalStoriesLeft = 1;
    await StoryService.markFreeStoryAsUsed(userUuid);
  } else if (totalStoriesLeft == 0) {
    return NextResponse.json(
      { message: "error", error: "No stories left." },
      { status: 400 }
    );
  }

  if (totalStoriesLeft == 0) {
    return NextResponse.json(
      { message: "error", error: "No stories left." },
      { status: 400 }
    );
  }

  const storyUuid = data.uuid;

  if (data.generateMode === "async") {
    //const storyUuid = await storyDB.addStory(data, [], null);
    data["uuid"] = storyUuid;
    await generateStoryAsync(data);

    return NextResponse.json(
      { message: "success", storyUuid: storyUuid },
      { status: 200 }
    );
  }

  const settingsObj = await storyDB.getStoryPrompts(openAImodel);

  let initialOpenAIPrompt = processPrompt(
    settingsObj[0].initialOpenAIPrompt,
    data,
    null
  );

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

  let storyGenPrompt = processPrompt(
    settingsObj[0].storyGenPrompt as string,
    data,
    storyData
  );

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

  //console.log("Message");
  //console.log(storyBodyCompletion.choices[0].message);

  const pages = processPages(
    storyBodyCompletion.choices[0].message.content as string
  );

  // console.log("Pages");
  // console.log(pages);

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

    data["pageNum"] = pageNum;
    data["storyPage"] = pages[intPageNum];

    let pagePrompt = processPrompt(settingsObj[0].pagePrompt, data, storyData);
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
      height: parseInt(settingsObj[0].leonardoheight, 10),
      modelId: settingsObj[0].leonardomodel,
      num_images: 1,
      presetStyle: "LEONARDO",
      prompt: leoPrompt,
      negative_prompt: settingsObj[0].imageNegPrompt,
      width: parseInt(settingsObj[0].leonardowidth, 10),
      elements: settingsObj[0].leonardoelements,
    };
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
    //console.log(options);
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

  if (hasUsedFreeStory) {
    await StoryService.deductStory(userUuid);
  }

  return NextResponse.json(
    { message: "success", storyUuid: storyUuid },
    { status: 200 }
  );
};

const processPrompt = (prompt: string, data: any, storyData: any) => {
  let processedPrompt = prompt;
  console.log(`Process Prompt: ${processedPrompt}`);
  console.log(`Process Prompt Data: ${JSON.stringify(data)}`);
  processedPrompt = processedPrompt.replace("[[GENDER]]", data.gender);
  processedPrompt = processedPrompt.replace("[[AGE]]", data.age);
  processedPrompt = processedPrompt.replace("[[PROMPT]]", data.prompt);
  processedPrompt = processedPrompt.replace("[[PARENTGOAL]]", data.parentGoal);
  processedPrompt = processedPrompt.replace("[[TITLE]]", data.title);
  processedPrompt = processedPrompt.replace("[[PAGENUM]]", data.pageNum);
  processedPrompt = processedPrompt.replace("[[STORYPAGE]]", data.storyPage);

  if (storyData) {
    const storyDataItems = processedPrompt.match(/{{(.*?)}}/g);
    storyDataItems?.forEach((item: string) => {
      const itemKey = item.slice(2, -2);
      processedPrompt = processedPrompt.replace(item, storyData[itemKey]);
    });
  }
  return processedPrompt;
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
