import { NextRequest, NextResponse } from "next/server";
import { StoryRepository } from "@/repositories/StoryRepository";

export const POST = async (
  req: NextRequest,
  { params }: { params: { storyUuid: string } }
) => {
  const storyDB = new StoryRepository();
  await storyDB.setAudioCompleted(params.storyUuid);
  return NextResponse.json({ status: "Done" }, { status: 200 });
};
