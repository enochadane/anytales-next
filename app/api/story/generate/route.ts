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

  console.log("Get settings obj");
  const settingsObj = await storyDB.getStoryPrompts("gpt-3.5-turbo");

  console.log(settingsObj);

  const initialOpenAIPrompt = `Below is information about a bedtime story:  

  Reader Gender: ${data.gender}
  Reader Age: ${data.age}
  Story Idea: ${data.prompt}
  Parent’s Story Goal: ${data.parentGoal}
  Title: ${data.title}
  
  
  Extract the following as a list. If there is nothing to extract, create the missing list item. Then create a story outline from the list that is inclusive and free of cultural bias. 
  
  Do not create a new line after the key
  Supporting Characters should be separated by a comma
  
  let's think step by step
  
  Sentence Structure: 
  Tone: 
  Vocabulary: 
  Narrative: 
  Main Character First and Last Name:
  Main Character Celebrity Lookalike:
  Main Character Species:
  Main Character Gender:
  Main Character Eye Color:
  Main Character Hair Color:
  Main Character Hair Style:
  Main Character Physical Features:
  Main Character Facial Features:
  Main Character Ethnicity:
  Main Character Skin Color:
  Main Character Skin Tone:
  Main Character Clothing Style: 
  Supporting Characters:
  Additional Character Physical Appearance: 
  Plot: 
  Location: 
  Genre: 
  Title:`;

  //console.log(initialOpenAIPrompt);

  const storyDataCompletion = await client.chat.completions.create({
    messages: [
      {
        role: "system",
        content: "You are a creative world class story outline generator. ",
      },
      { role: "user", content: initialOpenAIPrompt },
    ],
    model: "gpt-3.5-turbo",
  });

  const storyData = processResponse(
    storyDataCompletion.choices[0].message.content as string
  );
  //console.log(storyData);

  const storyGenPrompt = `Generate a bedtime story for a 3 year old child that is 10 pages in length.

  Story Information:
  Readers's Age: ${data.age}
  Reader's Gender: ${data.gender}
  Parent Goal: ${data.parentGoal}
  Sentence Structure: ${storyData["Sentence Structure"]}
  Tone: ${storyData.Tone}
  Vocabulary: ${storyData.Vocabulary}
  Narrative: ${storyData.Narrative}
  Main Character: ${storyData["Main Character"]}
  Main Character Species: ${storyData["Main Character Species"]}
  Main Character Ethnicity: ${storyData["Main Character Ethnicity"]}
  Main Character Skin Color: ${storyData["Main Character Skin Color"]}
  Main Character Skin Tone: ${storyData["Main Character Skin Tone"]}
  Main Character Gender: ${storyData["Main Character Gender"]}
  Main Character Hair Color: ${storyData["Main Character Hair Color"]}
  Main Character Hair Style: ${storyData["Main Character Hair Style"]}
  Main Character Eye Color: ${storyData["Main Character Eye Color"]}
  Main Character Physical Features: ${storyData["Main Character Physical Features"]}
  Main Character Facial Features: ${storyData["Main Character Facial Feature"]}
  Main Character Clothing Style: ${storyData["Main Character Clothing Style"]}
  Supporting Characters: ${storyData["Supporting Characters"]}
  Supporting Character Physical Appearance: ${storyData["Additional Character Physical Appearance"]}
  Plot: ${storyData.Plot}
  Location: ${storyData.Location}
  Genre: ${storyData.Genre}
  Title: ${data.title}
  
  Each page should include 2 or fewer Main Characters and supporting characters
  
  Let's think step by step.  `;

  const storyBodyCompletion = await client.chat.completions.create({
    messages: [
      {
        role: "system",
        content:
          "You are an world class expert creative story writer. Create a story and return a response in the following format only:|Page Number:Story Text:",
      },
      { role: "user", content: storyGenPrompt },
    ],
    model: "gpt-3.5-turbo",
  });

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

  const imagePromptPromises = Object.keys(pages).map((pageNum) => {
    const intPageNum = parseInt(pageNum, 10);

    pagesObjArr[intPageNum] = {
      "Page Number": intPageNum,
      url: "",
      text: "",
      "Story Text": pages[intPageNum],
      Title: "",
    };

    const pagePrompt = `Generate an image prompt using the Story Information, Image Prompt Information, and prompt creation instructions provided below. The prompt should vividly describe the Story Information, consider the Image Prompt Information and abide by the Prompt Creation Instructions in short statements

    Story Information: 
    Page Number ${pageNum}
    Story: ${pages[intPageNum]}
    
    Image Prompt Information: 
    Main Character: ${storyData["Main Character"]}
    Main Character Age: ${data.age}
    Main Character Gender: ${storyData["Main Character Gender"]}
    Main Character Species: ${storyData["Main Character Species"]}
    Main Character Ethnicity:  ${storyData["Main Character Ethnicity"]}
    Main Character Skin Color: ${storyData["Main Character Skin Color"]}
    Main Character Skin Tone: ${storyData["Main Character Skin Tone"]}
    Main Character Eye Color: ${storyData["Main Character Eye Color"]}
    Main Character Hair Color: ${storyData["Main Character Hair Color"]}
    Main Character Hair Style: ${storyData["Main Character Hair Style"]}
    Main Character Physical Features:  ${storyData["Main Character Physical Features"]}
    Main Character Facial Features:  ${storyData["Main Character Facial Feature"]}
    Main Character Clothing Style:  ${storyData["Main Character Clothing Style"]}
    Supporting Characters: ${storyData["Supporting Characters"]}
    Supporting Character Physical Appearance:  ${storyData["Additional Character Physical Appearance"]}
    
    Prompt Creation Instructions:
    1. Clearly, and precisely identify the main focus of the image.
    2. Begin with essential details in the description.
    3. Clearly set the background scene
    4. Include less than 2 characters
    5. Expand the description with single word specifics like the location and action
    6. Use Concise, impactful language.
    7. Balance creativity with realism; avoid complex and unrealistic descriptions.
    8. Separate concepts with commas 
    9. Use the first and last name of the characters when referencing them
    10. Use character ethnicity when referencing them
    11. Use the character's age when referencing them
    12. Use character physical appearance
    13. Do not use the page number in the image description.
    14. Do not create a story summary as the image description.
    15. Do not create a step by step list in the image description.
    16. Do not create a numbered list in the image description.
    17. Do not create a new line in the image description.
    18. Do not use a dash in the image description
    
    The prompt must be less than 300 characters.
    
    Let's think step by step
    
    Image Prompt:`;
    return client.chat.completions.create({
      messages: [
        {
          role: "system",
          content:
            "You are an world class expert Stable Diffusion prompt Engineer who creates prompts without turning them into lists.  Your prompts are structured in a way that are not rejected by AI content moderation.",
        },
        { role: "user", content: pagePrompt },
      ],
      model: "gpt-3.5-turbo",
    });
  });

  const imagePrompts = await Promise.all(imagePromptPromises);

  const generationIds: {}[] = [];
  const imageGenerationPromises = Object.keys(imagePrompts).map((index) => {
    const prompt = imagePrompts[index as any];
    const pageNum = parseInt(index, 10) + 1;
    pagesObjArr[pageNum].text = prompt.choices[0].message.content as string;

    const leonardoPromptObj = {
      height: 568,
      modelId: "e71a1c2f-4f80-4800-934f-2c68979d8cc8",
      num_images: 1,
      presetStyle: "LEONARDO",
      prompt: `${prompt.choices[0].message.content} candid, immensely detailed, ultra high resolution with sharp focus`,
      negative_prompt:
        "nude, violence, Ugly, Bad anatomy, Bad proportions, Bad quality, Blurry, Cropped, Deformed, Disconnected limbs, Out of frame, Out of focus, Dehydrated, Error, Disfigured, Disgusting, Extra arms, Extra limbs, Extra hands, Fused fingers, Gross proportions, Long neck, Low res, Low quality, Jpeg, Jpeg artifacts, Malformed limbs, Mutated, Mutated hands, Mutated limbs, Missing arms, Missing fingers, Picture frame, Poorly drawn hands, Poorly drawn face, Text, Signature, Username, Watermark, Worst quality, Pixel, Pixelated, Grainy, inconsistent style",
      width: 1024,
      elements: [
        {
          akUUID: "d5d5ce55-5f3b-4bea-bb37-df6a4b5f3519",
          weight: 1,
        },
      ],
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
    console.log(index);
    console.log(options);
    return fetch("https://cloud.leonardo.ai/api/rest/v1/generations", options)
      .then((response) => response.json())
      .then((response) => {
        console.log(response);
        pagesObjArr[pageNum].url = response.sdGenerationJob.generationId;
        generationIds.push({ index: index, response: response });
      })
      .catch((err) => console.error(err));
  });

  const imagePromptResponses = await Promise.all(imageGenerationPromises);
  console.log(generationIds);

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
      const pageNum = parseInt(bits[0].substring(5), 10);
      const pageText = bits[bits.length - 1].trim();
      pageObj[pageNum] = pageText;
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
