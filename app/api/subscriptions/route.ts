import { NextRequest, NextResponse } from "next/server";
import SubscriptionsService from "@/services/SubscriptionService";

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
    console.log(`Fetching active subscriptions for user ${userUuid}`);
    const subscriptions = await SubscriptionsService.getActiveSubscriptions(
      userUuid
    );
    console.log(
      `Successfully fetched active subscriptions for user ${userUuid}`
    );
    return NextResponse.json(subscriptions);
  } catch (error) {
    console.error(`Error fetching active subscriptions: ${error}`);
    return NextResponse.json(
      { error: "Error fetching active subscriptions" },
      { status: 500 }
    );
  }
};

export const POST = async (req: NextRequest) => {
  const body = await req.json();

  try {
    console.log(`Creating subscription with data ${JSON.stringify(body)}`);
    const [subscription] = await SubscriptionsService.createSubscription(body);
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

export const PUT = async (
  req: NextRequest,
  { params }: { params: { id: string } }
) => {
  const id = params.id;
  const body = await req.json();

  try {
    console.log(
      `Updating subscription with ID ${id} and data ${JSON.stringify(body)}`
    );
    const [subscription] = await SubscriptionsService.updateSubscription(
      id,
      body
    );
    console.log(`Successfully updated subscription with ID ${id}`);
    return NextResponse.json(subscription, { status: 201 });
  } catch (error) {
    console.error(`Error updating subscription: ${error}`);
    return NextResponse.json(
      { error: "Error updating subscription" },
      { status: 500 }
    );
  }
};
