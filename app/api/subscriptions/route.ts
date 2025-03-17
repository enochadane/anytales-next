import { NextRequest, NextResponse } from "next/server";
import SubscriptionsService from "@/services/SubscriptionService";
import {
  SubscriptionInterval,
  SubscriptionOrigin,
} from "@/schemas/subscriptions";

export const GET = async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const userUuid = searchParams.get("userUuid");
  const storeTransactionId = searchParams.get("storeTransactionId");
  const storeOriginalTransactionId = searchParams.get(
    "storeOriginalTransactionId"
  );

  let isActive: boolean | null = null;
  const isActiveParam = searchParams.get("active");

  if (isActiveParam !== null) {
    if (isActiveParam.toLowerCase() === "true") {
      isActive = true;
    } else if (isActiveParam.toLowerCase() === "false") {
      isActive = false;
    }
  }

  if (!userUuid) {
    console.error("Error: User UUID is required");
    return NextResponse.json(
      { error: "User UUID is required" },
      { status: 400 }
    );
  }

  try {
    let subscriptions;

    if (isActive === true) {
      console.log(`Fetching active subscriptions for user ${userUuid}`);
      subscriptions = await SubscriptionsService.getActiveSubscriptions(
        userUuid,
        storeTransactionId,
        storeOriginalTransactionId
      );
    } else if (isActive === false) {
      console.log(`Fetching inactive subscriptions for user ${userUuid}`);
      subscriptions = await SubscriptionsService.getInactiveSubscriptions(
        userUuid,
        storeTransactionId,
        storeOriginalTransactionId
      );
    } else {
      console.log(`Fetching all subscriptions for user ${userUuid}`);
      subscriptions = await SubscriptionsService.getAllSubscriptions(
        userUuid,
        storeTransactionId,
        storeOriginalTransactionId
      );
    }

    console.log(`Successfully fetched subscriptions for user ${userUuid}`);
    return NextResponse.json(subscriptions);
  } catch (error) {
    console.error(`Error fetching subscriptions: ${error}`);
    return NextResponse.json(
      { error: "Error fetching subscriptions" },
      { status: 500 }
    );
  }
};

const validateSubscriptionFields = (
  userUuid: string,
  interval: any,
  totalStories: number,
  subscriptionOrigin: any
) => {
  const missingFields = [];
  if (!userUuid) missingFields.push("userUuid");
  if (!interval) missingFields.push("interval");
  if (!totalStories) missingFields.push("totalStories");

  if (missingFields.length > 0) {
    return missingFields.map((field) => `${field} is required.`);
  }

  if (!SubscriptionInterval.enumValues.includes(interval)) {
    return [
      `Invalid interval type. Allowed values: ${SubscriptionInterval.enumValues.join(
        ", "
      )}`,
    ];
  }

  if (
    subscriptionOrigin &&
    !SubscriptionOrigin.enumValues.includes(subscriptionOrigin)
  ) {
    return [
      `Invalid subscription origin. Allowed values: ${SubscriptionOrigin.enumValues.join(
        ", "
      )}`,
    ];
  }

  if (typeof totalStories !== "number" || totalStories <= 0) {
    return ["Total stories must be a positive number"];
  }

  return [];
};

export const POST = async (req: NextRequest) => {
  const body = await req.json();

  const {
    userUuid,
    interval,
    totalStories = 0,
    isUnlimited = false,
    storeProductId,
    storeTransactionId,
    storeOriginalTransactionId,
    expiryTimeMillis,
    subscriptionOrigin,
    receipt,
  } = body;

  const validationErrors = validateSubscriptionFields(
    userUuid,
    interval,
    totalStories,
    subscriptionOrigin
  );
  if (validationErrors.length > 0) {
    return NextResponse.json(
      { error: validationErrors.join(", ") },
      { status: 400 }
    );
  }

  try {
    console.log(`Creating subscription with data ${JSON.stringify(body)}`);
    const [subscription] = await SubscriptionsService.createSubscription({
      userUuid,
      interval,
      totalStories,
      storiesLeft: totalStories,
      isUnlimited,
      storeProductId,
      storeTransactionId,
      storeOriginalTransactionId,
      expiryTimeMillis,
      subscriptionOrigin,
      receipt,
    });
    console.log(`Successfully created subscription with ID ${subscription.id}`);
    return NextResponse.json(subscription, { status: 201 });
  } catch (error) {
    console.error(`Error creating subscription: ${error}`);
    return NextResponse.json(
      { error: "Error creating subscription" },
      { status: 500 }
    );
  }
};

export const PUT = async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) {
    console.error("Error: Subscription ID is required");
    return NextResponse.json(
      { error: "Subscription ID is required" },
      { status: 400 }
    );
  }

  const body = await req.json();
  const {
    totalStories,
    isActive,
    isUnlimited,
    storeProductId,
    storeTransactionId,
    storeOriginalTransactionId,
    expiryTimeMillis,
    subscriptionOrigin,
    receipt,
    interval,
  } = body;

  try {
    const [existingSubscription] =
      await SubscriptionsService.getSubscriptionByUuid(id);
    if (!existingSubscription) {
      console.log(`Subscription not found with uuid ${id}. Returning 404.`);
      return NextResponse.json(
        { error: "Subscription not found." },
        { status: 404 }
      );
    }

    const updateData: any = {};

    if (totalStories) {
      console.log(
        `Updating subscription ${id} with total stories ${totalStories}`
      );
      updateData.storiesLeft = existingSubscription.storiesLeft + totalStories;
      updateData.totalStories =
        existingSubscription.totalStories + totalStories;
    }

    if (isActive !== undefined) {
      updateData.isActive = isActive;
    }

    if (storeProductId) {
      updateData.storeProductId = storeProductId;
    }

    if (storeTransactionId) {
      updateData.storeTransactionId = storeTransactionId;
    }

    if (storeOriginalTransactionId) {
      updateData.storeOriginalTransactionId = storeOriginalTransactionId;
    }

    if (expiryTimeMillis) {
      updateData.expiryTimeMillis = expiryTimeMillis;
    }

    if (subscriptionOrigin) {
      updateData.subscriptionOrigin = subscriptionOrigin;
    }

    if (receipt) {
      updateData.receipt = receipt;
    }

    if (interval) {
      updateData.interval = interval;
    }

    if (isUnlimited !== undefined) {
      updateData.isUnlimited = isUnlimited;
    }

    console.log(`Updating subscription ${id}`);
    const [subscription] = await SubscriptionsService.updateSubscription(
      id,
      updateData
    );

    console.log(`Updated subscription ${id}`);
    return NextResponse.json(subscription, { status: 201 });
  } catch (error) {
    console.error(`Error updating subscription: ${error}`);
    return NextResponse.json(
      { error: "Error updating subscription" },
      { status: 500 }
    );
  }
};
