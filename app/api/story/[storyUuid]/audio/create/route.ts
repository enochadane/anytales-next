import { NextRequest, NextResponse } from "next/server";
import { StoryRepository } from "@/repositories/StoryRepository";

export const POST = async (
  req: NextRequest,
  { params }: { params: { storyUuid: string } }
) => {
  const storyDB = new StoryRepository();
  let searchUuid = params.storyUuid;
  console.log(params);
  console.log(searchUuid);
  if (searchUuid) {
    const storyObj = await storyDB.getStoryInfo(searchUuid);

    let openAiStyle: "alloy" | "echo" | "fable" | "onyx" | "nova" | "shimmer";

    const audioStyle = storyObj.story[0]["audioStyle"];
    if (audioStyle == "Cori") openAiStyle = "shimmer";
    else if (audioStyle == "Clay") openAiStyle = "fable";
    else openAiStyle = "nova";
    /*
      await storyDB.setAudioInProgress(searchUuid);
    
      try {
        await fetch("https://n8n.tools.wocketship.com/webhook/audio", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            story: storyObj.story[0],
            pages: storyObj.pages,
            audioStyle: openAiStyle,
          }),
        });
      } catch (err) {
        console.error("Error fetching", err);
      }
      */

    return NextResponse.json({ story: storyObj }, { status: 200 });
  }
};
