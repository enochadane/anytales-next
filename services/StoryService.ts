import SubscriptionRepository from "@/repositories/SubscriptionRepository";
import OneTimePurchaseRepository from "@/repositories/OneTimePurchaseRepository";
import { StoryRepository } from "@/repositories/StoryRepository";

class StoryService {
  static subscriptionRepository = new SubscriptionRepository();
  static oneTimePurchaseRepository = new OneTimePurchaseRepository();
  static storyRepository = new StoryRepository();
  static async getTotalStoriesLeft(userUuid: string) {
    try {
      const subscriptionStoriesLeft =
        await this.subscriptionRepository.getStoriesLeftByUser(userUuid);

      const oneTimePurchaseStoriesLeft =
        await this.oneTimePurchaseRepository.getStoriesLeftByUser(userUuid);

      return subscriptionStoriesLeft + oneTimePurchaseStoriesLeft;
    } catch (error) {
      console.error("Error calculating total stories left: ", error);
      throw error;
    }
  }

  static async deductStory(userUuid: string): Promise<void> {
    try {
      return this.storyRepository.deductStoryCount(userUuid);
    } catch (error) {
      console.error("Error deducting story: ", error);
      throw error;
    }
  }

  static async hasUsedFreeStory(userUuid: string): Promise<boolean> {
    try {
      return this.storyRepository.hasUsedFreeStory(userUuid);
    } catch (error) {
      console.error("Error checking free story usage: ", error);
      throw error;
    }
  }

  static async markFreeStoryAsUsed(userUuid: string): Promise<void> {
    try {
      return this.storyRepository.markFreeStoryAsUsed(userUuid);
    } catch (error) {
      console.error("Error marking free story as used: ", error);
      throw error;
    }
  }

  static async hasUnlimitedAccess(userUuid: string): Promise<boolean> {
    try {
      return this.storyRepository.hasUnlimitedAccess(userUuid);
    } catch (error) {
      console.error("Error checking unlimited access: ", error);
      throw error;
    }
  }
}

export default StoryService;
