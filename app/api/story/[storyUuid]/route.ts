import { NextRequest, NextResponse } from "next/server";
import { StoryRepository } from "@/repositories/StoryRepository";

export const GET = async (
  req: NextRequest,
  { params }: { params: { storyUuid: string } }
) => {
  console.log(req.nextUrl.searchParams);
  const storyDB = new StoryRepository();
  let searchUuid = params.storyUuid;
  console.log(searchUuid);
  if (searchUuid) {
    const storyObj = await storyDB.getStoryInfo(searchUuid);
    return NextResponse.json(
      { story: storyObj.story[0], pages: storyObj.pages },
      { status: 200 }
    );
  }
};
