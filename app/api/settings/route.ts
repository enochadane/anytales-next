import { type NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { StoryRepository } from "@/repositories/StoryRepository";

export const GET = async (req: NextRequest) => {
  const storyDB = new StoryRepository();

  let engine = req.nextUrl.searchParams.get("engine");
  if (!engine) engine = "gpt-3.5-turbo";

  const settingsObj = await storyDB.getStoryPrompts(engine);

  return NextResponse.json({ settings: settingsObj[0] }, { status: 200 });
};
