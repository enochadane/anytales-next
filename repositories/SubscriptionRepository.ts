import { Subscriptions } from "@/schemas/subscriptions";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db/index";

class SubscriptionRepository {
  async getSubscriptionByUuid(uuid: string) {
    return db.select().from(Subscriptions).where(eq(Subscriptions.id, uuid));
  }

  async getUnlimitedSubscriptionByUser(
    userUuid: string,
    isUnlimited: boolean,
    interval: "weekly" | "monthly" | "yearly"
  ) {
    return db
      .select()
      .from(Subscriptions)
      .where(
        and(
          eq(Subscriptions.userUuid, userUuid),
          eq(Subscriptions.isUnlimited, isUnlimited),
          eq(Subscriptions.interval, interval)
        )
      );
  }

  async getActiveSubscriptionByUser(
    userUuid: string,
    storeTransactionId?: string | null,
    storeOriginalTransactionId?: string | null
  ) {
    const conditions = [
      eq(Subscriptions.userUuid, userUuid),
      eq(Subscriptions.isActive, true),
    ];

    if (storeTransactionId)
      conditions.push(eq(Subscriptions.storeTransactionId, storeTransactionId));
    if (storeOriginalTransactionId)
      conditions.push(
        eq(Subscriptions.storeOriginalTransactionId, storeOriginalTransactionId)
      );

    return db
      .select()
      .from(Subscriptions)
      .where(and(...conditions));
  }

  async getInactiveSubscriptionsByUser(
    userUuid: string,
    storeTransactionId?: string | null,
    storeOriginalTransactionId?: string | null
  ) {
    const conditions = [
      eq(Subscriptions.userUuid, userUuid),
      eq(Subscriptions.isActive, false),
    ];

    if (storeTransactionId)
      conditions.push(eq(Subscriptions.storeTransactionId, storeTransactionId));
    if (storeOriginalTransactionId)
      conditions.push(
        eq(Subscriptions.storeOriginalTransactionId, storeOriginalTransactionId)
      );

    return db
      .select()
      .from(Subscriptions)
      .where(and(...conditions));
  }

  async getAllSubscriptionsByUser(
    userUuid: string,
    storeTransactionId?: string | null,
    storeOriginalTransactionId?: string | null
  ) {
    const conditions = [eq(Subscriptions.userUuid, userUuid)];

    if (storeTransactionId)
      conditions.push(eq(Subscriptions.storeTransactionId, storeTransactionId));
    if (storeOriginalTransactionId)
      conditions.push(
        eq(Subscriptions.storeOriginalTransactionId, storeOriginalTransactionId)
      );

    return db
      .select()
      .from(Subscriptions)
      .where(and(...conditions));
  }

  async createSubscription(subscriptionData: any) {
    return db.insert(Subscriptions).values(subscriptionData).returning();
  }

  async updateSubscription(
    id: string,
    updatedData: Partial<typeof Subscriptions>
  ) {
    return db
      .update(Subscriptions)
      .set(updatedData)
      .where(eq(Subscriptions.id, id))
      .returning();
  }

  async updateSubscriptionByStripeId(
    stripeId: string,
    updatedData: Partial<typeof Subscriptions>
  ) {
    return db
      .update(Subscriptions)
      .set(updatedData)
      .where(eq(Subscriptions.storeProductId, stripeId))
      .returning();
  }

  async getStoriesLeftByUser(userUuid: string): Promise<number> {
    const result = await db
      .select({
        storiesLeft: Subscriptions.storiesLeft,
      })
      .from(Subscriptions)
      .where(
        and(
          eq(Subscriptions.userUuid, userUuid),
          eq(Subscriptions.isActive, true)
        )
      );

    return result.reduce(
      (total: any, row: any) => total + (row.storiesLeft || 0),
      0
    );
  }

  async increaseStoriesLeft(
    userUuid: string,
    increment: number
  ): Promise<void> {
    const activeSubscription = await db
      .select()
      .from(Subscriptions)
      .where(
        and(
          eq(Subscriptions.userUuid, userUuid),
          eq(Subscriptions.isActive, true)
        )
      )
      .limit(1);

    if (!activeSubscription.length) {
      throw new Error("No active subscription found to increase stories.");
    }

    const subscription = activeSubscription[0];

    await db
      .update(Subscriptions)
      .set({ storiesLeft: subscription.storiesLeft + increment })
      .where(eq(Subscriptions.id, subscription.id));
  }

  async reduceStoriesLeft(userUuid: string): Promise<void> {
    const activeSubscription = await db
      .select()
      .from(Subscriptions)
      .where(
        and(
          eq(Subscriptions.userUuid, userUuid),
          eq(Subscriptions.isActive, true),
          gt(Subscriptions.storiesLeft, 0)
        )
      )
      .limit(1);

    if (!activeSubscription.length) {
      throw new Error("No active subscription with stories left found");
    }

    const subscription = activeSubscription[0];

    await db
      .update(Subscriptions)
      .set({ storiesLeft: subscription.storiesLeft - 1 })
      .where(eq(Subscriptions.id, subscription.id));
  }
}

export default SubscriptionRepository;
