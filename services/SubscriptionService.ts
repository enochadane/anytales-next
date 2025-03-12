import SubscriptionRepository from "@/repositories/SubscriptionRepository";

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

  static async getUnlimitedSubscriptionByUser(
    userUuid: string,
    isUnlimited: boolean,
    interval: "weekly" | "monthly" | "yearly"
  ) {
    try {
      return this.subscriptionRepository.getUnlimitedSubscriptionByUser(
        userUuid,
        isUnlimited,
        interval
      );
    } catch (error) {
      console.error("Error fetching unlimited subscription: ", error);
      throw error;
    }
  }

  static async getActiveSubscriptions(
    userUuid: string,
    storeTransactionId?: string | null,
    storeOriginalTransactionId?: string | null
  ) {
    try {
      return this.subscriptionRepository.getActiveSubscriptionByUser(
        userUuid,
        storeTransactionId,
        storeOriginalTransactionId
      );
    } catch (error) {
      console.error("Error fetching active subscription: ", error);
      throw error;
    }
  }

  static async getInactiveSubscriptions(
    userUuid: string,
    storeTransactionId?: string | null,
    storeOriginalTransactionId?: string | null
  ) {
    try {
      return this.subscriptionRepository.getInactiveSubscriptionsByUser(
        userUuid,
        storeTransactionId,
        storeOriginalTransactionId
      );
    } catch (error) {
      console.error("Error fetching inactive subscriptions: ", error);
      throw error;
    }
  }

  static async getAllSubscriptions(
    userUuid: string,
    storeTransactionId?: string | null,
    storeOriginalTransactionId?: string | null
  ) {
    try {
      return this.subscriptionRepository.getAllSubscriptionsByUser(
        userUuid,
        storeTransactionId,
        storeOriginalTransactionId
      );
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

  static async updateSubscriptionByStripeId(
    userUuid: string,
    updatedData: any
  ) {
    try {
      return this.subscriptionRepository.updateSubscriptionByStripeId(
        userUuid,
        updatedData
      );
    } catch (error) {
      console.error("Error updating subscription: ", error);
      throw error;
    }
  }
}

export default SubscriptionsService;
