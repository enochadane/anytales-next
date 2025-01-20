import { NextRequest, NextResponse } from "next/server";
import OneTimePurchasesService from "@/services/OneTimePurchaseService";
import SubscriptionsService from "@/services/SubscriptionService";
import StoryService from "@/services/StoryService";

export const GET = async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const userUuid = searchParams.get("userUuid");

  if (!userUuid) {
    console.error("Error: User UUID is required");
    return NextResponse.json(
      { error: "User UUID is required" },
      { status: 400 }
    );
  }

  try {
    const purchases = await OneTimePurchasesService.getOneTimePurchases(
      userUuid
    );

    const subscriptions = await SubscriptionsService.getActiveSubscriptions(
      userUuid
    );

    const totalStoriesLeft = await StoryService.getTotalStoriesLeft(userUuid);

    const userHasUsedFreeStory = await StoryService.hasUsedFreeStory(userUuid);

    return NextResponse.json({
      data: {
        purchases,
        subscriptions,
        totalStoriesLeft,
        userHasUsedFreeStory,
      },
    });
  } catch (error) {
    console.error(`Error fetching all-tiers: ${error}`);
    return NextResponse.json(
      { error: "Error fetching all-tiers for user" },
      { status: 500 }
    );
  }
};
