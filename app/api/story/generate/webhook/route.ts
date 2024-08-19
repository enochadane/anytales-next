import { NextResponse } from "next/server";
import { StoryRepository } from "@/repositories/StoryRepository";

export const POST = async (req: Request) => {
  const data = await req.json();
  console.log("Webhook POST");
  console.log(data.data.object.images);

  const storyDB = new StoryRepository();

  await storyDB.updateImageUrl(
    data.data.object.images[0].generationId,
    data.data.object.images[0].url
  );

  return NextResponse.json({ message: "success" }, { status: 200 });
};
