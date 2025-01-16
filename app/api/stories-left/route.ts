import { NextRequest, NextResponse } from "next/server";
import StoryService from "@/services/StoryService";

export async function GET(req: NextRequest) {
  console.log("Received GET request:", req.url);

  const { searchParams } = new URL(req.url);
  const userUuid = searchParams.get("userUuid");

  if (!userUuid) {
    console.warn("User UUID is missing in request");
    return NextResponse.json(
      { error: "User UUID is required" },
      { status: 400 }
    );
  }

  try {
    console.log(`Fetching total stories left for user ${userUuid}`);
    const totalStoriesLeft = await StoryService.getTotalStoriesLeft(userUuid);
    console.log(`Total stories left for user ${userUuid}: ${totalStoriesLeft}`);
    return NextResponse.json({ totalStoriesLeft });
  } catch (error) {
    console.error("Error fetching total stories left: ", error);
    return NextResponse.json(
      { error: "Error fetching total stories left" },
      { status: 500 }
    );
  }
}

