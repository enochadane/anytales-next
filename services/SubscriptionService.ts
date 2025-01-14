import SubscriptionRepository from "@/repositories/SubscriptionRepository";
import { Subscriptions } from "@/schemas/subscriptions";

class SubscriptionsService {
  static subscriptionRepository = new SubscriptionRepository();
  static async getActiveSubscriptions(userUuid: string) {
    try {
      const subscription =
        await this.subscriptionRepository.getActiveSubscriptionByUser(userUuid);
      if (!subscription.length) {
        throw new Error("No active subscription found");
      }
      return subscription[0];
    } catch (error) {
      console.error("Error fetching active subscription: ", error);
      throw error;
    }
  }

  static async createSubscription(
    subscriptionData: Partial<typeof Subscriptions>
  ) {
    try {
      return this.subscriptionRepository.createSubscription(subscriptionData);
    } catch (error) {
      console.error("Error creating subscription: ", error);
      throw error;
    }
  }

  static async updateSubscription(
    id: string,
    updatedData: Partial<typeof Subscriptions>
  ) {
    try {
      return this.subscriptionRepository.updateSubscription(id, updatedData);
    } catch (error) {
      console.error("Error updating subscription: ", error);
      throw error;
    }
  }
}

export default SubscriptionsService;
