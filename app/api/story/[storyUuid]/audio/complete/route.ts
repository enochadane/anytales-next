import { NextRequest, NextResponse } from "next/server";
import { StoryRepository } from "@/repositories/StoryRepository";

export const POST = async (
  req: NextRequest,
  { params }: { params: { storyUuid: string } }
) => {
  const storyDB = new StoryRepository();
  const data = await req.json();
  console.log("Complete Audio");
  console.log(`Data: ${JSON.stringify(data.data)}`);
  for (let p = 1; p <= 10; p++) {
    await storyDB.addAudioLength(params.storyUuid, data.data[p].duration, p);
    await storyDB.addAudioTimestamps(
      params.storyUuid,
      data.data[p].timestamp,
      p
    );
    await storyDB.setAudioPage(params.storyUuid, p);
  }
  await storyDB.setAudioCompleted(params.storyUuid);
  return NextResponse.json({ status: "Done" }, { status: 200 });
};
