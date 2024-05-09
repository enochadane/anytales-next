import { NextResponse } from "next/server";
import { type NextRequest } from "next/server";
import OpenAI from "openai";
const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");
const mp3Duration = require("mp3-duration");

import { StoryRepository } from "@/repositories/StoryRepository";
const openai = new OpenAI({ apiKey: process.env.OPENAI_TOKEN });

const s3Bucket = new S3Client({
  region: "us-west-2",
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
  },
});

export const PATCH = async (req: NextRequest) => {
  const data = await req.json();

  const storyDB = new StoryRepository();
  await storyDB.setAudioCompleted(data.storyUuid);
  return NextResponse.json({ status: "Done" }, { status: 200 });
};

export const POST = async (req: NextRequest) => {
  const data = await req.formData();
  const storyUuid = data.get("storyUuid");
  const pageNum = data.get("pageNum");
  const file = data.get("audioFile") as File;
  const storyDB = new StoryRepository();
  const fileBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(fileBuffer);

  mp3Duration(buffer, function (err: any, duration: number) {
    //if (err) return console.log(err.message);
    //console.log("Your file is " + duration + " seconds long");
    storyDB.addAudioLength(storyUuid as string, duration);
  });

  ///*
  const s3data = new PutObjectCommand({
    Bucket: "anytalesdev-stories",
    Key: `${storyUuid}/page${pageNum}.mp3`,
    Body: buffer,
    ContentEncoding: "base64",
  });
  // console.log(`Send ${photoResults.objects[i].headerInfo.contentId}`)
  // console.log(s3data)
  try {
    await s3Bucket.send(s3data);
    // console.log('Response obtained', data)
  } catch (err) {
    console.error("Error in uploading to S3 bucket", err);
    throw err;
  }
  //*/

  return NextResponse.json({ status: "Done" }, { status: 200 });
};

// To handle a GET request to /api
export const GET = async (req: NextRequest) => {
  console.log(req.nextUrl.searchParams);
  const storyDB = new StoryRepository();
  let searchUuid = req.nextUrl.searchParams.get("uuid");
  console.log(searchUuid);
  if (searchUuid) {
    const storyObj = await storyDB.getStoryInfo(searchUuid);

    let openAiStyle: "alloy" | "echo" | "fable" | "onyx" | "nova" | "shimmer";

    const audioStyle = storyObj.story[0]["audioStyle"];
    if (audioStyle == "Cori") openAiStyle = "shimmer";
    else if (audioStyle == "Clay") openAiStyle = "fable";
    else openAiStyle = "nova";

    await storyDB.setAudioInProgress(searchUuid);
    //console.log(storyObj);
    ///*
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
      //throw err;
    }
    //*/

    /*


    let audioPromises = new Array();

    for (const pageInd in storyObj.pages) {
      audioPromises.push(
        openai.audio.speech.create({
          model: "tts-1",
          voice: openAiStyle,
          input: storyObj.pages[pageInd]["pageText"],
        })
      );
    }

    await Promise.all(audioPromises).then((audioData) => {
      console.log("Finished Promises");
      console.log(audioData);
    });
    /*
    console.log("Finished promises");
    console.log(audioData);
    audioData.forEach((data, ind) => {
      console.log(`Buffer Data ${ind}`);
      console.log(data);
      //const buffer = Buffer.from(data.arrayBuffer());
      //console.log(buffer);
    });
    */
    /*
      const buffer = Buffer.from(await mp3.arrayBuffer());

      const s3data = new PutObjectCommand({
        Bucket: "anytalesdev-stories",
        Key: `${searchUuid}/page${storyObj.pages[pageInd].pageNum}.mp3`,
        Body: buffer,
        ContentEncoding: "base64",
      });
      // console.log(`Send ${photoResults.objects[i].headerInfo.contentId}`)
      // console.log(s3data)
      try {
        await s3Bucket.send(s3data);
        // console.log('Response obtained', data)
      } catch (err) {
        console.error("Error in uploading to S3 bucket", err);
        throw err;
      }
    }
    */

    return NextResponse.json({ story: storyObj }, { status: 200 });
  }
};
