import { NextResponse } from "next/server";
import { type NextRequest } from "next/server";
import { StoryRepository } from "@/repositories/StoryRepository";

export const POST = async (req: NextRequest) => {
  console.log(req.nextUrl.searchParams);
  console.log(req.nextUrl);
  const storyDB = new StoryRepository();
  let searchUuid = req.nextUrl.searchParams.get("uuid");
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
