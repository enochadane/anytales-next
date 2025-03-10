import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

import stripe from "../../../../lib/stripe";
import OneTimePurchasesService from "@/services/OneTimePurchaseService";
import SubscriptionsService from "@/services/SubscriptionService";
import UsersService from "@/services/UserService";

export async function POST(req: NextRequest) {
  const sig = req.headers.get("stripe-signature");
  if (!sig)
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });

  let event: Stripe.Event;

  try {
    const rawBody = await req.text();
    event = stripe.webhooks.constructEvent(
      rawBody,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    console.error("Webhook error:", err.message);
    return NextResponse.json({ error: err.message }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
  }

  if (event.type === "customer.subscription.deleted") {
    await handleSubscriptionCanceled(event.data.object as Stripe.Subscription);
  }

  return NextResponse.json({ received: true }, { status: 200 });
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  if (!session.customer_details?.email) return;
  const email = session.customer_details.email;
  const searchParams = new Map();
  searchParams.set("email", email);
  const users = await UsersService.getUserInfo(searchParams);
  if (!users.length) return console.error(`User not found for email: ${email}`);

  const metadata = session.metadata || {};
  const mode = session.mode;
  const paymentType = metadata.paymenttype;
  const storyCount = metadata.storycount;

  for (const user of users) {
    if (mode === "payment") {
      await OneTimePurchasesService.createOneTimePurchase({
        userUuid: user.uuid,
        storeProductId: session.payment_intent,
        storeTransactionId: session.id,
        storeOriginalTransactionId: session.id,
        type: paymentType === "onetime" ? "unlimited" : "top-up",
        totalStories: storyCount === "unlimited" ? 0 : parseInt(storyCount),
        storiesLeft: storyCount === "unlimited" ? 0 : parseInt(storyCount),
        subscriptionOrigin: "stripe",
      });

      if (storyCount === "unlimited") {
        await UsersService.updateHasUnlimitedAccess(user.uuid, true);
      }
    }

    if (mode === "subscription") {
      await SubscriptionsService.createSubscription({
        userUuid: user.uuid,
        storeProductId: session.subscription,
        storeTransactionId: session.id,
        storeOriginalTransactionId: session.id,
        interval: "yearly",
        totalStories: parseInt(storyCount),
        storiesLeft: parseInt(storyCount),
        isActive: true,
        subscriptionOrigin: "stripe",
      });
    }
  }
}

async function handleSubscriptionCanceled(subscription: Stripe.Subscription) {
  const customer = await stripe.customers.retrieve(
    subscription.customer as string
  );
  if (!("email" in customer) || !customer.email) return;

  const searchParams = new Map();
  searchParams.set("email", customer.email);
  const users = await UsersService.getUserInfo(searchParams);

  if (!users || users.length === 0) {
    return console.error(`User not found for email: ${customer.email}`);
  }

  SubscriptionsService.updateSubscriptionByStripeId(subscription.id, {
    isActive: false,
  });

  console.log(`Subscription canceled for user ${customer.email}`);
}
