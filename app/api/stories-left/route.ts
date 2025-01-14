import { NextResponse } from "next/server";
import StoryService from "@/services/StoryService";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const userUuid = searchParams.get("userUuid");

  if (!userUuid) {
    return NextResponse.json(
      { error: "User UUID is required" },
      { status: 400 }
    );
  }

  try {
    const totalStoriesLeft = await StoryService.getTotalStoriesLeft(userUuid);
    return NextResponse.json({ totalStoriesLeft });
  } catch (error) {
    console.error("Error fetching total stories left: ", error);
    return NextResponse.json(
      { error: "Error fetching total stories left" },
      { status: 500 }
    );
  }
}
