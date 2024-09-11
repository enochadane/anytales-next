import { type NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { StoryRepository } from "@/repositories/StoryRepository";

const storyDB = new StoryRepository();

export const GET = async (req: NextRequest) => {
  let engine = req.nextUrl.searchParams.get("engine");
  if (!engine) engine = "gpt-3.5-turbo";

  const settingsObj = await storyDB.getStoryPrompts(engine);

  return NextResponse.json({ settings: settingsObj[0] }, { status: 200 });
};

export const POST = async (req: Request) => {
  const data = await req.json();
  console.log("POST Settings");
  console.log(data);
  await storyDB.updateSettings(data);

  return NextResponse.json(
    { message: "success", settings: data },
    { status: 200 }
  );
};
