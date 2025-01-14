import { NextRequest, NextResponse } from "next/server";
import SubscriptionsService from "@/services/SubscriptionService";

export const GET = async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const userUuid = searchParams.get("userUuid");

  if (!userUuid) {
    return NextResponse.json(
      { error: "User UUID is required" },
      { status: 400 }
    );
  }

  try {
    const subscriptions = await SubscriptionsService.getActiveSubscriptions(
      userUuid
    );
    return NextResponse.json(subscriptions);
  } catch (error) {
    return NextResponse.json(
      { error: "Error fetching subscriptions" },
      { status: 500 }
    );
  }
};

export const POST = async (req: NextRequest) => {
  const body = await req.json();

  try {
    const subscription = await SubscriptionsService.createSubscription(body);
    return NextResponse.json(subscription, { status: 201 });
  } catch (error) {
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
    const subscription = await SubscriptionsService.updateSubscription(
      id,
      body
    );
    return NextResponse.json(subscription, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Error updating subscription" },
      { status: 500 }
    );
  }
};
