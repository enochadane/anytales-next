import { NextRequest, NextResponse } from "next/server";
import StoryService from "@/services/StoryService";
import SubscriptionsService from "@/services/SubscriptionService";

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
    const freeStoriesLeft = await StoryService.getFreeStoriesLeft(userUuid);
    console.log(
      `Total stories left for user ${userUuid}: ${totalStoriesLeft} - Free stories left: ${freeStoriesLeft}`
    );
    return NextResponse.json(
      { totalStoriesLeft, freeStoriesLeft },
      { status: 200 }
    );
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

    if (!userUuid || typeof increment !== "number") {
      return NextResponse.json(
        { error: "Invalid input. Provide userUuid and increment (number)." },
        { status: 400 }
      );
    }

    const hasUnlimitedAccess = await StoryService.hasUnlimitedAccess(userUuid);
    if (hasUnlimitedAccess) {
      return NextResponse.json(
        { message: "Stories updated successfully." },
        { status: 200 }
      );
    }

    const freeStoriesLeft = await StoryService.getFreeStoriesLeft(userUuid);
    if (freeStoriesLeft > 0) {
      await StoryService.reduceFreeStoriesLeft(userUuid);
      return NextResponse.json(
        { message: "Stories updated successfully." },
        { status: 200 }
      );
    }

    const [unlimitedSubscription] =
      await SubscriptionsService.getUnlimitedSubscriptionByUser(
        userUuid,
        true,
        "yearly"
      );
    if (unlimitedSubscription) {
      return NextResponse.json(
        { message: "Stories updated successfully." },
        { status: 200 }
      );
    }

    const hasUsedFreeStory = await StoryService.hasUsedFreeStory(userUuid);
    if (!hasUsedFreeStory) {
      console.log(`Marking user ${userUuid} as used free story`);
      await StoryService.markFreeStoryAsUsed(userUuid);
      return NextResponse.json(
        { message: "Stories updated successfully." },
        { status: 200 }
      );
    }

    console.log(`Updating storiesLeft for user ${userUuid} by ${increment}`);
    await StoryService.updateStoriesLeft(userUuid, increment);

    return NextResponse.json(
      { message: "Stories updated successfully." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating storiesLeft: ", error);
    return NextResponse.json(
      { error: "Error updating storiesLeft" },
      { status: 500 }
    );
  }
}
