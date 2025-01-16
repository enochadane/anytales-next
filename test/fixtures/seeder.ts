import { db } from "@/db/index";
import {
  usersData,
  subscriptionsData,
  oneTimePurchasesData,
} from "@/test/fixtures/data";
import { Users } from "@/schemas/users";
import { Subscriptions } from "@/schemas/subscriptions";
import { OneTimePurchases } from "@/schemas/oneTimePurchases";

export async function seedAll() {
  await db.insert(Users).values(usersData);
  await db.insert(Subscriptions).values(subscriptionsData);
  await db.insert(OneTimePurchases).values(oneTimePurchasesData);
}

export async function deleteAll() {
  await db.delete(OneTimePurchases);
  await db.delete(Subscriptions);
  await db.delete(Users);
}
