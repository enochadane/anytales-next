import { type NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { StoryRepository } from "@/repositories/StoryRepository";

const storyDB = new StoryRepository();
const leoAPIKey = "d88aa50d-fcaa-493f-abf0-47fdb60d732b";

export const GET = async (req: NextRequest) => {
  let engine = req.nextUrl.searchParams.get("engine");
  if (!engine) engine = "gpt-3.5-turbo";

  const settingsObj = await storyDB.getStoryPrompts(engine);

  const options = {
    method: "GET",
    headers: {
      accept: "application/json",
      authorization: "Bearer d88aa50d-fcaa-493f-abf0-47fdb60d732b",
    },
  };

  const modelReq = await fetch(
    "https://cloud.leonardo.ai/api/rest/v1/platformModels",
    options
  );
  const modelList = await modelReq.json();

  const elementReq = await fetch(
    "https://cloud.leonardo.ai/api/rest/v1/elements",
    options
  );
  const elementList = await elementReq.json();

  return NextResponse.json(
    { settings: settingsObj[0], models: modelList, elements: elementList },
    { status: 200 }
  );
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
