import StoryService from "@/services/StoryService";
import { deleteAll, seedAll } from "@/test/fixtures/seeder";
import {
  oneTimePurchasesData,
  subscriptionsData,
  usersData,
} from "@/test/fixtures/data";
import SubscriptionRepository from "@/repositories/SubscriptionRepository";
import OneTimePurchasesRepository from "@/repositories/OneTimePurchaseRepository";

describe("StoryService", () => {
  beforeEach(async () => {
    await deleteAll();
    await seedAll();
  });

  describe("getTotalStoriesLeft", () => {
    it("should return the sum of subscriptions and one-time purchase stories", async () => {
      const totalStoriesLeftForUserOne =
        subscriptionsData[0].storiesLeft + oneTimePurchasesData[0].storiesLeft;
      const totalStories = await StoryService.getTotalStoriesLeft(
        usersData[0].uuid
      );
      expect(totalStories).toBe(totalStoriesLeftForUserOne);
    });

    it("should return the sum of only active subscription and one-time purchase stories", async () => {
      const storiesLeftFromActiveSubscription = subscriptionsData[1].isActive
        ? subscriptionsData[1].storiesLeft
        : 0;

      const totalStoriesLeftForUserTwo =
        storiesLeftFromActiveSubscription + oneTimePurchasesData[1].storiesLeft;
      const totalStories = await StoryService.getTotalStoriesLeft(
        usersData[1].uuid
      );
      expect(totalStories).toBe(totalStoriesLeftForUserTwo);
    });
  });

  describe("deductStory", () => {
    it("should deduct from subscription first if available", async () => {
      await StoryService.deductStory(usersData[0].uuid);
      const subscriptionRepository = new SubscriptionRepository();

      const storiesLeft = await subscriptionRepository.getStoriesLeftByUser(
        usersData[0].uuid
      );

      expect(storiesLeft).toBe(subscriptionsData[0].storiesLeft - 1);
    });

    it("should deduct from one-time purchase when subscription is empty or subscription storiesLeft is zero", async () => {
      for (let i = 0; i < subscriptionsData[0].storiesLeft; i++) {
        await StoryService.deductStory(usersData[0].uuid);
      }

      const subscriptionRepository = new SubscriptionRepository();
      const oneTimePurchaseRepository = new OneTimePurchasesRepository();

      const subscriptionStoriesLeft =
        await subscriptionRepository.getStoriesLeftByUser(usersData[0].uuid);

      expect(subscriptionStoriesLeft).toBe(0);

      await StoryService.deductStory(usersData[0].uuid);

      const oneTimePurchaseStoriesLeft =
        await oneTimePurchaseRepository.getStoriesLeftByUser(usersData[0].uuid);

      expect(oneTimePurchaseStoriesLeft).toBe(
        oneTimePurchasesData[0].storiesLeft - 1
      );
    });
  });

  describe("hasUsedFreeStory", () => {
    it("should return false for new users", async () => {
      const hasUsed = await StoryService.hasUsedFreeStory(usersData[0].uuid);
      expect(hasUsed).toBe(false);
    });

    it("should return true after marking free story as used", async () => {
      await StoryService.markFreeStoryAsUsed(usersData[0].uuid);
      const hasUsed = await StoryService.hasUsedFreeStory(usersData[0].uuid);
      expect(hasUsed).toBe(true);
    });
  });
});
