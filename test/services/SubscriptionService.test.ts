import SubscriptionsService from "@/services/SubscriptionService";
import { deleteAll, seedAll } from "@/test/fixtures/seeder";
import { subscriptionsData, usersData } from "@/test/fixtures/data";

describe("SubscriptionsService", () => {
  beforeEach(async () => {
    await deleteAll();
    await seedAll();
  });

  describe("getSubscriptionByUuid", () => {
    it("should return the subscription for a valid UUID", async () => {
      const subscriptionUuid = subscriptionsData[0].id; 
      const [subscription] = await SubscriptionsService.getSubscriptionByUuid(
        subscriptionUuid
      );
      expect(subscription).toEqual(
        expect.objectContaining({
          id: subscriptionUuid,
          userUuid: subscriptionsData[0].userUuid,
          interval: subscriptionsData[0].interval,
          totalStories: subscriptionsData[0].totalStories,
          storiesLeft: subscriptionsData[0].storiesLeft,
          isActive: subscriptionsData[0].isActive,
        })
      );
    });

    it("should throw an error for a non-existent UUID", async () => {
      const nonExistentUuid = "non-existent-uuid";
      await expect(
        SubscriptionsService.getSubscriptionByUuid(nonExistentUuid)
      ).rejects.toThrow(
        'invalid input syntax for type uuid: "non-existent-uuid"'
      );
    });
  });

  describe("getActiveSubscriptions", () => {
    it("should return the active subscription for a given user", async () => {
      const userUuid = usersData[0].uuid;
      const [subscription] = await SubscriptionsService.getActiveSubscriptions(
        userUuid
      );
      expect(subscription).toEqual(
        expect.objectContaining({
          id: subscriptionsData[0].id,
          userUuid: subscriptionsData[0].userUuid,
          interval: subscriptionsData[0].interval,
          totalStories: subscriptionsData[0].totalStories,
          storiesLeft: subscriptionsData[0].storiesLeft,
          isActive: subscriptionsData[0].isActive,
        })
      );
    });

    it("should throw an error if no active subscription exists for the user", async () => {
      const userUuid = "non-existent-uuid";
      await expect(
        SubscriptionsService.getActiveSubscriptions(userUuid)
      ).rejects.toThrow(
        'invalid input syntax for type uuid: "non-existent-uuid"'
      );
    });
  });

  describe("createSubscription", () => {
    it("should successfully create a subscription with valid data", async () => {
      const subscriptionData = {
        userUuid: usersData[2].uuid,
        interval: "monthly",
        totalStories: 5,
        storiesLeft: 5,
        isActive: true,
      };

      const [subscription] = await SubscriptionsService.createSubscription(
        subscriptionData
      );

      expect(subscription).toHaveProperty("id");
      expect(subscription).toHaveProperty(
        "userUuid",
        subscriptionData.userUuid
      );
      expect(subscription).toHaveProperty(
        "interval",
        subscriptionData.interval
      );
      expect(subscription).toHaveProperty(
        "isActive",
        subscriptionData.isActive
      );
      expect(subscription).toHaveProperty(
        "totalStories",
        subscriptionData.totalStories
      );
      expect(subscription).toHaveProperty(
        "storiesLeft",
        subscriptionData.storiesLeft
      );
    });

    it("should throw an error when invalid data is provided", async () => {
      const invalidData = {
        userUuid: "non-existent-uuid",
        interval: "invalid-interval",
        totalStories: -1,
        storiesLeft: -1,
        isActive: "invalid-boolean",
      };
      await expect(
        SubscriptionsService.createSubscription(invalidData)
      ).rejects.toThrow(
        'invalid input syntax for type uuid: "non-existent-uuid"'
      );
    });
  });

  describe("updateSubscription", () => {
    it("should successfully update a subscription with valid data", async () => {
      const subscriptionId = subscriptionsData[0].id;
      const updatedData = {
        isActive: false,
      };

      const [updatedSubscription] =
        await SubscriptionsService.updateSubscription(
          subscriptionId,
          updatedData
        );

      expect(updatedSubscription).toEqual(
        expect.objectContaining({
          id: subscriptionId,
          isActive: updatedData.isActive,
        })
      );
    });

    it("should throw an error when trying to update a non-existent subscription", async () => {
      const nonExistentId = "non-existent-id";
      const updatedData = {
        interval: "weekly",
        totalStories: 10,
        storiesLeft: 10,
        isActive: false,
      };
      await expect(
        SubscriptionsService.updateSubscription(nonExistentId, updatedData)
      ).rejects.toThrow(
        'invalid input syntax for type uuid: "non-existent-id"'
      );
    });
  });
});
