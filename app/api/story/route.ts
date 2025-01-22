import { NextResponse } from "next/server";
import { type NextRequest } from "next/server";
import moment from "moment";

import StoryService from "@/services/StoryService";
import { StoryRepository } from "@/repositories/StoryRepository";

// To handle a GET request to /api
export const GET = async (req: NextRequest) => {
  console.log(req.nextUrl.searchParams);
  const storyDB = new StoryRepository();
  let searchUuid = req.nextUrl.searchParams.get("uuid");
  console.log(searchUuid);
  let searchEmail = req.nextUrl.searchParams.get("email");
  let searchProfileUuid = req.nextUrl.searchParams.get("profileUuid");
  let timestamp = req.nextUrl.searchParams.get("timestamp");
  let direction = req.nextUrl.searchParams.get("direction");
  if (!timestamp) timestamp = moment().toISOString();
  if (!direction) direction = "DESC";
  if (searchUuid) {
    if (searchUuid.indexOf(",") >= 0) {
      const storyObjArr = await storyDB.getMultipleStoryInfo(
        searchUuid.split(",")
      );
      return NextResponse.json({ stories: storyObjArr }, { status: 200 });
    } else {
      const storyObj = await storyDB.getStoryInfo(searchUuid);
      return NextResponse.json({ story: storyObj }, { status: 200 });
    }
  } else if (searchEmail) {
    console.log(searchEmail);
    const storyObj = await storyDB.getStoryList(
      searchEmail,
      timestamp,
      direction,
      searchProfileUuid
    );
    const stories = storyObj.stories;
    return NextResponse.json({ stories }, { status: 200 });
  }
};

export const PUT = async (req: Request) => {
  const storyDB = new StoryRepository();
  const data = await req.json();
  console.log("PUT");
  console.log(process.env);
  console.log(data);

  const userUuid = data.story.userUuid;
  let totalStoriesLeft = await StoryService.getTotalStoriesLeft(userUuid);
  const hasUsedFreeStory = await StoryService.hasUsedFreeStory(userUuid);
  if (!hasUsedFreeStory) {
    totalStoriesLeft = 1;
  }
  console.log(
    `UUID: ${userUuid} - Has Used Free Story: ${hasUsedFreeStory} - tS LEFT: ${totalStoriesLeft}`
  );

  const storyUuid = await storyDB.addStory(
    data.story,
    data.pages,
    data.errors,
    userUuid,
    hasUsedFreeStory
  );
  return NextResponse.json(
    { message: "success", storyUuid: storyUuid },
    { status: 200 }
  );
};
