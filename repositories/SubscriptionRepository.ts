import { Subscriptions } from "@/schemas/subscriptions";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db/index";

class SubscriptionRepository {
  async getSubscriptionByUuid(uuid: string) {
    return db.select().from(Subscriptions).where(eq(Subscriptions.id, uuid));
  }

  async getActiveSubscriptionByUser(userUuid: string) {
    return db
      .select()
      .from(Subscriptions)
      .where(
        and(
          eq(Subscriptions.userUuid, userUuid),
          eq(Subscriptions.isActive, true)
        )
      );
  }

  async getAllSubscriptionsByUser(userUuid: string) {
    return db
      .select()
      .from(Subscriptions)
      .where(eq(Subscriptions.userUuid, userUuid));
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

