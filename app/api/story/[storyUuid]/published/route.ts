import { NextRequest, NextResponse } from "next/server";
import { StoryRepository } from "@/repositories/StoryRepository";

export const POST = async (
  req: NextRequest,
  { params }: { params: { storyUuid: string } }
) => {
  const storyDB = new StoryRepository();
  const data = await req.json();
  console.log("Log status");
  console.log(`Data: ${JSON.stringify(data.data)}`);
  await storyDB.updatePublished(params.storyUuid, data.published);
  return NextResponse.json({ status: "Done" }, { status: 200 });
};
