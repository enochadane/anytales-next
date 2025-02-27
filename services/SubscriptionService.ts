import SubscriptionRepository from "@/repositories/SubscriptionRepository";
import { Subscriptions } from "@/schemas/subscriptions";

class SubscriptionsService {
  static subscriptionRepository = new SubscriptionRepository();

  static async getSubscriptionByUuid(uuid: string) {
    try {
      return this.subscriptionRepository.getSubscriptionByUuid(uuid);
    } catch (error) {
      console.error("Error fetching subscription: ", error);
      throw error;
    }
  }

  static async getActiveSubscriptions(userUuid: string) {
    try {
      return this.subscriptionRepository.getActiveSubscriptionByUser(userUuid);
    } catch (error) {
      console.error("Error fetching active subscription: ", error);
      throw error;
    }
  }

  static async getAllSubscriptions(userUuid: string) {
    try {
      return this.subscriptionRepository.getAllSubscriptionsByUser(userUuid);
    } catch (error) {
      console.error("Error fetching all subscriptions: ", error);
      throw error;
    }
  }

  static async createSubscription(subscriptionData: any) {
    try {
      return this.subscriptionRepository.createSubscription(subscriptionData);
    } catch (error) {
      console.error("Error creating subscription: ", error);
      throw error;
    }
  }

  static async updateSubscription(id: string, updatedData: any) {
    try {
      return this.subscriptionRepository.updateSubscription(id, updatedData);
    } catch (error) {
      console.error("Error updating subscription: ", error);
      throw error;
    }
  }
}

export default SubscriptionsService;

