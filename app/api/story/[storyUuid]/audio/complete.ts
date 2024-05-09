import { NextRequest, NextResponse } from "next/server";
import { StoryRepository } from "@/repositories/StoryRepository";

export const POST = async (req: NextRequest) => {
  const data = await req.json();

  const storyDB = new StoryRepository();
  await storyDB.setAudioCompleted(data.storyUuid);
  return NextResponse.json({ status: "Done" }, { status: 200 });
};
