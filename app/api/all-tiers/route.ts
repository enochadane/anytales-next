import { NextRequest, NextResponse } from "next/server";
import OneTimePurchasesService from "@/services/OneTimePurchaseService";
import SubscriptionsService from "@/services/SubscriptionService";
import StoryService from "@/services/StoryService";

export const GET = async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const userUuid = searchParams.get("userUuid");
  const activeParam = searchParams.get("onlyActive");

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

    let subscriptions;
    if (activeParam === null) {
      subscriptions = await SubscriptionsService.getActiveSubscriptions(
        userUuid
      );
    } else {
      const isActive = activeParam === "true";
      subscriptions = isActive
        ? await SubscriptionsService.getActiveSubscriptions(userUuid)
        : await SubscriptionsService.getAllSubscriptions(userUuid).then(
            (allSubs) => allSubs.filter((sub) => !sub.isActive)
          );
    }

    const totalStoriesLeft = await StoryService.getTotalStoriesLeft(userUuid);

    const freeStoriesLeft = await StoryService.getFreeStoriesLeft(userUuid);

    return NextResponse.json({
      data: {
        purchases,
        subscriptions,
        totalStoriesLeft,
        freeStoriesLeft,
        freeStories: 3,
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
