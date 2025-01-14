import OneTimePurchaseRepository from "@/repositories/OneTimePurchaseRepository";
import { OneTimePurchases } from "@/schemas/oneTimePurchases";

class OneTimePurchasesService {
  static oneTimePurchaseRepository = new OneTimePurchaseRepository();
  static async getOneTimePurchases(userUuid: string) {
    try {
      return this.oneTimePurchaseRepository.getOneTimePurchasesByUser(
        userUuid
      );
    } catch (error) {
      console.error("Error fetching one-time purchases: ", error);
      throw error;
    }
  }

  static async createOneTimePurchase(
    purchaseData: Partial<typeof OneTimePurchases>
  ) {
    try {
      return this.oneTimePurchaseRepository.createOneTimePurchase(
        purchaseData
      );
    } catch (error) {
      console.error("Error creating one-time purchase: ", error);
      throw error;
    }
  }

  static async updateOneTimePurchase(
    id: string,
    updatedData: Partial<typeof OneTimePurchases>
  ) {
    try {
      return await this.oneTimePurchaseRepository.updateOneTimePurchase(
        id,
        updatedData
      );
    } catch (error) {
      console.error("Error updating one-time purchase: ", error);
      throw error;
    }
  }
}

export default OneTimePurchasesService;
