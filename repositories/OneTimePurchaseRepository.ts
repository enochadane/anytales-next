import { OneTimePurchases } from "@/schemas/oneTimePurchases";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db/index";

class OneTimePurchasesRepository {
  async getOneTimePurchasesByUser(userUuid: string) {
    return db
      .select()
      .from(OneTimePurchases)
      .where(eq(OneTimePurchases.userUuid, userUuid));
  }

  async createOneTimePurchase(purchaseData: any) {
    return db.insert(OneTimePurchases).values(purchaseData).returning();
  }

  async updateOneTimePurchase(
    id: string,
    updatedData: Partial<typeof OneTimePurchases>
  ) {
    return db
      .update(OneTimePurchases)
      .set(updatedData)
      .where(eq(OneTimePurchases.id, id))
      .returning();
  }

  async getStoriesLeftByUser(userUuid: string): Promise<number> {
    const result = await db
      .select({
        storiesLeft: OneTimePurchases.storiesLeft,
      })
      .from(OneTimePurchases)
      .where(eq(OneTimePurchases.userUuid, userUuid));

    return result.reduce(
      (total: any, row: any) => total + (row.storiesLeft || 0),
      0
    );
  }

  async increaseStoriesLeft(
    userUuid: string,
    increment: number
  ): Promise<void> {
    const purchase = await db
      .select()
      .from(OneTimePurchases)
      .where(eq(OneTimePurchases.userUuid, userUuid))
      .limit(1);

    if (!purchase.length) {
      throw new Error("No one-time purchase found to increase stories.");
    }

    const oneTimePurchase = purchase[0];

    await db
      .update(OneTimePurchases)
      .set({ storiesLeft: oneTimePurchase.storiesLeft + increment })
      .where(eq(OneTimePurchases.id, oneTimePurchase.id));
  }

  async reduceStoriesLeft(userUuid: string): Promise<void> {
    const purchase = await db
      .select()
      .from(OneTimePurchases)
      .where(
        and(
          eq(OneTimePurchases.userUuid, userUuid),
          gt(OneTimePurchases.storiesLeft, 0)
        )
      )
      .limit(1);

    if (!purchase.length) {
      throw new Error("No one-time purchase with stories left found");
    }

    const oneTimePurchase = purchase[0];

    await db
      .update(OneTimePurchases)
      .set({ storiesLeft: oneTimePurchase.storiesLeft - 1 })
      .where(eq(OneTimePurchases.id, oneTimePurchase.id));
  }
}

export default OneTimePurchasesRepository;
