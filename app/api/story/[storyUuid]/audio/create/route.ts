import { NextRequest, NextResponse } from "next/server";
const { Readable } = require("stream");
import { toFile } from "openai/uploads";

const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");
const mp3Duration = require("mp3-duration");
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env["OPENAI_TOKEN"], // This is the default and can be omitted
});

import { StoryRepository } from "@/repositories/StoryRepository";

const s3Bucket = new S3Client({
  region: "us-west-2",
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
  },
});

export const POST = async (
  req: NextRequest,
  { params }: { params: { storyUuid: string } }
) => {
  const storyDB = new StoryRepository();
  const storyObj = await storyDB.getStoryInfo(params.storyUuid);
  await storyDB.setAudioInProgress(params.storyUuid);

  const s3data = new PutObjectCommand({
    Bucket: "anytales-movie-dev",
    Key: `tasks/createStory/${params.storyUuid}.json`,
    Body: JSON.stringify({
      generator: "audio",
      storyObj: storyObj,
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

  return NextResponse.json(
    { story: storyObj.story[0], pages: storyObj.pages },
    { status: 200 }
  );
};

/*
export const POST = async (
  req: NextRequest,
  { params }: { params: { storyUuid: string } }
) => {
  const storyDB = new StoryRepository();
  let searchUuid = params.storyUuid;
  console.log(params);
  console.log(searchUuid);
  if (searchUuid) {
    await storyDB.setAudioInProgress(searchUuid);
    const storyObj = await storyDB.getStoryInfo(searchUuid);

    let openAiStyle: "alloy" | "echo" | "fable" | "onyx" | "nova" | "shimmer";

    const audioStyle = storyObj.story[0]["audioStyle"];
    if (audioStyle == "Cori") openAiStyle = "shimmer";
    else if (audioStyle == "Clay") openAiStyle = "fable";
    else openAiStyle = "nova";

    try {
      await fetch("https://n8n.tools.wocketship.com/webhook/audio", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          story: storyObj.story[0],
          pages: storyObj.pages,
          audioStyle: openAiStyle,
        }),
      });
    } catch (err) {
      console.error("Error fetching", err);
    }

    return NextResponse.json(
      { story: storyObj.story[0], pages: storyObj.pages },
      { status: 200 }
    );
  }
};
*/

export const PUT = async (
  req: NextRequest,
  { params }: { params: { storyUuid: string } }
) => {
  console.log(req.nextUrl.searchParams);
  const storyDB = new StoryRepository();
  let searchUuid = params.storyUuid;
  console.log(searchUuid);
  if (searchUuid) {
    const storyObj = await storyDB.getStoryInfo(searchUuid);
    let openAiStyle: "alloy" | "echo" | "fable" | "onyx" | "nova" | "shimmer";

    const audioStyle = storyObj.story[0]["audioStyle"];
    if (audioStyle == "Cori") openAiStyle = "shimmer";
    else if (audioStyle == "Clay") openAiStyle = "fable";
    else openAiStyle = "nova";

    await storyDB.setAudioInProgress(searchUuid);

    const audioPromises = storyObj.pages.map((page: any) => {
      return client.audio.speech.create({
        model: "tts-1",
        voice: openAiStyle,
        input: page.pageText,
      });
    });

    const audioResponses = await Promise.all(audioPromises);

    const bufferPromises = audioResponses.map(async (resp, ind) => {
      return streamToBuffer(resp.body);
    });

    const bufferResponses = await Promise.all(bufferPromises);

    const durationPromises = bufferResponses.map((buffer, ind) => {
      let pageNum = ind + 1;

      return mp3Duration(buffer, function (err: any, duration: number) {
        if (err) return console.log(err.message);
        storyDB.addAudioLength(searchUuid as string, duration, pageNum);
      });
    });

    const dictationPromises = bufferResponses.map(async (buffer) => {
      const audioReadStream = Readable.from(buffer);

      const tmpFile = await toFile(audioReadStream, "tmpfile.mp3");
      return await client.audio.transcriptions.create({
        file: tmpFile,
        model: "whisper-1",
        response_format: "verbose_json",
        timestamp_granularities: ["word"],
      });
    });

    const dictationResponses = await Promise.all(dictationPromises);
    console.log("Dictation");
    dictationResponses.forEach((dictResp, ind) => {
      let pageNum = ind + 1;
      const cleanObj = { ...(dictResp as { words: []; text: string }) };
      console.log(cleanObj.words);
      storyDB.addAudioTimestamps(searchUuid as string, cleanObj.words, pageNum);
    });

    const durationResponses = await Promise.all(durationPromises);

    const s3promises = bufferResponses.map(async (buffer, ind) => {
      let pageNum = ind + 1;
      const s3data = new PutObjectCommand({
        Bucket: "anytalesdev-stories",
        Key: `${searchUuid}/page${pageNum}.mp3`,
        Body: buffer,
        ContentEncoding: "base64",
      });
      // console.log(`Send ${photoResults.objects[i].headerInfo.contentId}`)
      // console.log(s3data)
      try {
        await s3Bucket.send(s3data);
        await storyDB.setAudioPage(searchUuid, pageNum);
        //console.log("Response obtained", s3data);
      } catch (err) {
        console.error("Error in uploading to S3 bucket", err);
        throw err;
      }
    });

    const s3responses = await Promise.all(s3promises);
    await storyDB.setAudioCompleted(searchUuid);
    /*
    

    try {
      await fetch("https://n8n.tools.wocketship.com/webhook/audio", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          story: storyObj.story[0],
          pages: storyObj.pages,
          audioStyle: openAiStyle,
        }),
      });
    } catch (err) {
      console.error("Error fetching", err);
    }
    */
    const updatedStoryObj = await storyDB.getStoryInfo(searchUuid);

    return NextResponse.json(
      { story: storyObj.story[0], pages: storyObj.pages },
      { status: 200 }
    );
  }
};

async function streamToBuffer(readableStream: any) {
  return new Promise((resolve, reject) => {
    const chunks: any = [];
    readableStream.on("data", (data: any) => {
      if (typeof data === "string") {
        // Convert string to Buffer assuming UTF-8 encoding
        chunks.push(Buffer.from(data, "utf-8"));
      } else if (data instanceof Buffer) {
        chunks.push(data);
      } else {
        // Convert other data types to JSON and then to a Buffer
        const jsonData = JSON.stringify(data);
        chunks.push(Buffer.from(jsonData, "utf-8"));
      }
    });
    readableStream.on("end", () => {
      resolve(Buffer.concat(chunks));
    });
    readableStream.on("error", reject);
  });
}
