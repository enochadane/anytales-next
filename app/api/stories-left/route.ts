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

export async function PUT(req: NextRequest) {
  console.log("Received PUT request:", req.url);

  try {
    const body = await req.json();
    const { userUuid, increment } = body;

    if (
      !userUuid ||
      typeof increment !== "number" ||
      ![-1, 1].includes(increment)
    ) {
      return NextResponse.json(
        { error: "Invalid input. Provide userUuid and increment (1 or -1)." },
        { status: 400 }
      );
    }

    console.log(`Updating storiesLeft for user ${userUuid} by ${increment}`);
    await StoryService.updateStoriesLeft(userUuid, increment);

    return NextResponse.json({ message: "Stories updated successfully." });
  } catch (error) {
    console.error("Error updating storiesLeft: ", error);
    return NextResponse.json(
      { error: "Error updating storiesLeft" },
      { status: 500 }
    );
  }
}

