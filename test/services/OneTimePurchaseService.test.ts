import { v4 as uuidv4 } from "uuid";
import OneTimePurchasesService from "@/services/OneTimePurchaseService";
import { deleteAll, seedAll } from "@/test/fixtures/seeder";
import { oneTimePurchasesData, usersData } from "@/test/fixtures/data";

describe("OneTimePurchasesService", () => {
  beforeEach(async () => {
    await deleteAll();
    await seedAll();
  });

  describe("getOneTimePurchases", () => {
    it("should return one-time purchases for a given user", async () => {
      const userUuid = usersData[0].uuid;
      const [purchases] = await OneTimePurchasesService.getOneTimePurchases(
        userUuid
      );
      expect(purchases).toEqual(
        expect.objectContaining({
          id: oneTimePurchasesData[0].id,
          userUuid: oneTimePurchasesData[0].userUuid,
          type: oneTimePurchasesData[0].type,
          totalStories: oneTimePurchasesData[0].totalStories,
          storiesLeft: oneTimePurchasesData[0].storiesLeft,
        })
      );
    });

    it("should return an empty array if no purchases exist for the user", async () => {
      const userUuid = uuidv4();
      const purchases = await OneTimePurchasesService.getOneTimePurchases(
        userUuid
      );
      expect(purchases).toEqual([]);
    });
  });

  describe("createOneTimePurchase", () => {
    it("should successfully create a one-time purchase with valid data for top-up", async () => {
      const purchaseData: {
        userUuid: string;
        type: "top-up" | "lifetime";
        totalStories: number;
        storiesLeft: number;
      } = {
        userUuid: usersData[0].uuid,
        type: "top-up",
        totalStories: 10,
        storiesLeft: 10,
      };
      const [purchase] = await OneTimePurchasesService.createOneTimePurchase(
        purchaseData
      );

      expect(purchase).toHaveProperty("id");
      expect(purchase).toHaveProperty("userUuid", purchaseData.userUuid);
      expect(purchase).toHaveProperty("type", purchaseData.type);
      expect(purchase).toHaveProperty(
        "totalStories",
        purchaseData.totalStories
      );
      expect(purchase).toHaveProperty("storiesLeft", purchaseData.storiesLeft);
    });

    it("should throw an error when invalid data is provided", async () => {
      const invalidData = {
        userUuid: uuidv4(),
        type: "invalid-type",
        totalStories: -1,
        storiesLeft: -1,
      };
      await expect(
        OneTimePurchasesService.createOneTimePurchase(invalidData)
      ).rejects.toThrow(
        'invalid input value for enum purchase_type: "invalid-type"'
      );
    });
  });

  describe("updateOneTimePurchase", () => {
    it("should successfully update a one-time purchase with valid data", async () => {
      const purchaseId = oneTimePurchasesData[0].id;
      const updatedData = {
        userUuid: usersData[0].uuid,
        type: "top-up",
        totalStories: 20,
        storiesLeft: 20,
      };
      const [updatedPurchase] =
        await OneTimePurchasesService.updateOneTimePurchase(
          purchaseId,
          updatedData
        );
      expect(updatedPurchase).toEqual(
        expect.objectContaining({
          id: purchaseId,
          userUuid: usersData[0].uuid,
          type: "top-up",
          totalStories: 20,
          storiesLeft: 20,
        })
      );
    });

    it("should throw an error when trying to update a non-existent purchase", async () => {
      const nonExistentId = "non-existent-id";
      const updatedData = {
        userUuid: usersData[0].uuid,
        type: "top-up",
        totalStories: 20,
        storiesLeft: 20,
      };
      await expect(
        OneTimePurchasesService.updateOneTimePurchase(
          nonExistentId,
          updatedData
        )
      ).rejects.toThrow(
        'invalid input syntax for type uuid: "non-existent-id"'
      );
    });
  });
});
