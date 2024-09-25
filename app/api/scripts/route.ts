import { StoryRepository } from "@/repositories/StoryRepository";
const { eq, asc, and, gt, lt, sql, desc, inArray } = require("drizzle-orm");
import { NextResponse } from "next/server";
import { type NextRequest } from "next/server";
const { S3Client, ListObjectsV2Command } = require("@aws-sdk/client-s3");
import console from "console";

const storyDB = new StoryRepository();

import { Stories } from "@/schemas/stories";

import { Pages } from "@/schemas/pages";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";

const connection = neon(process.env.POSTGRES_DB_URL as string);

const s3Bucket = new S3Client({
  region: "us-west-2",
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
  },
});

export const GET = async (req: NextRequest) => {
  const db = drizzle(connection);
  console.log("GET DATA");

  const audioStories = await db
    .select()
    .from(Stories)
    .where(eq(Stories.audioStatus, "complete"));

  console.log(audioStories);

  let storiesWithNoUrl = [] as any;
  let storiesWithUrl = [] as any;

  const storyPromises = audioStories.map((story) => {
    return db.select().from(Pages).where(eq(Pages.storyUuid, story.uuid));
  });

  const storyPromiseResults = await Promise.all(storyPromises);
  storyPromiseResults.forEach((pages) => {
    if (!pages[0].audiourl) storiesWithNoUrl.push(pages[0].storyUuid);
    else storiesWithUrl.push(pages[0].storyUuid);
  });
  storiesWithNoUrl.push("TEST");
  storiesWithUrl.push("TESTING");
  console.log(storiesWithNoUrl);

  const photoPromises = storiesWithNoUrl.map((storyUuid: any) => {
    return getPhotos(storyUuid);
  });

  const photoResults = await Promise.all(photoPromises);

  const updatePromises = [] as any;
  console.log("Photo Results");
  /*
  photoResults.forEach((photoList) => {
    const firstPageString = photoList[0].slice(41, -4);
    const firstPageNum = parseInt(firstPageString, 10);
    const storyUuid = photoList[0].substr(0, 36);
    let pageNumShift = 0;
    if (firstPageNum == 0) {
      pageNumShift = 1;
    }
    updatePromises.push(
      photoList.map((photo: any) => {
        const pageString = photo.slice(41, -4);
        const pageNum = parseInt(pageString, 10);
        console.log(
          storyUuid +
            " " +
            pageNum +
            " " +
            `https://anytalesdev-stories.s3.us-west-2.amazonaws.com/${photo}`
        );
        return db
          .update(Pages)
          .set({
            audiourl: `https://anytalesdev-stories.s3.us-west-2.amazonaws.com/${photo}`,
          })
          .where(
            and(
              eq(Pages.storyUuid, storyUuid),
              eq(Pages.pageNum, pageNum + pageNumShift)
            )
          );
      })
    );
  });
  */

  //await Promise.all(updatePromises);

  return NextResponse.json(
    {
      with: storiesWithUrl,
      without: storiesWithNoUrl,
      photoResults,
    },
    { status: 200 }
  );
};

const getPhotos = async (storyUuid: any) => {
  const command = new ListObjectsV2Command({
    Bucket: "anytalesdev-stories",
    Delimiter: "/",
    Prefix: storyUuid + "/",
  });
  const response = await s3Bucket.send(command);
  const photoUrls = response.Contents?.map((file: any) => {
    return file.Key;
  });
  return photoUrls;
};
