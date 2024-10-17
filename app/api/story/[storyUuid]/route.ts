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

export const POST = async (
  req: NextRequest,
  { params }: { params: { storyUuid: string } }
) => {
  const data = await req.json();

  const storyDB = new StoryRepository();
  let searchUuid = params.storyUuid;
  console.log("Update generation IDs");
  console.log(searchUuid);
  console.log(`Data: ${JSON.stringify(data)}`);
  if (searchUuid) {
    await storyDB.updateGenerationId(
      data.generationId,
      data.storyUuid,
      data.pageNum
    );
    return NextResponse.json({ message: "success" }, { status: 200 });
  }
};
