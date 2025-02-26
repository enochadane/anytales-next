import { NextRequest, NextResponse } from "next/server";
import OneTimePurchasesService from "@/services/OneTimePurchaseService";
import { PurchaseType } from "@/schemas/oneTimePurchases";

export const GET = async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const userUuid = searchParams.get("userUuid");

  if (!userUuid) {
    console.error("Error: User UUID is required");
    return NextResponse.json(
      { error: "User UUID is required" },
      { status: 400 }
    );
  }

  try {
    const purchases = await OneTimePurchasesService.getOneTimePurchases(
      userUuid
    );
    console.log(`Successfully fetched one-time purchases for user ${userUuid}`);
    return NextResponse.json(purchases);
  } catch (error) {
    console.error(`Error fetching one-time purchases: ${error}`);
    return NextResponse.json(
      { error: "Error fetching one-time purchases" },
      { status: 500 }
    );
  }
};

export const POST = async (req: NextRequest) => {
  const body = await req.json();

  const {
    userUuid,
    type,
    totalStories,
    storeProductId,
    storeTransactionId,
    storeOriginalTransactionId,
    expiryTimeMillis,
    receipt,
  } = body;

  if (!userUuid || !type || !totalStories) {
    console.error("Error: All fields are required");
    return NextResponse.json(
      { error: "All fields are required" },
      { status: 400 }
    );
  }

  if (!PurchaseType.enumValues.includes(type)) {
    console.error(
      `Error: Invalid purchase type. Allowed values: ${PurchaseType.enumValues.join(
        ", "
      )}`
    );
    return NextResponse.json(
      {
        error: `Invalid purchase type. Allowed values: ${PurchaseType.enumValues.join(
          ", "
        )}`,
      },
      { status: 400 }
    );
  }

  if (typeof totalStories !== "number" || totalStories <= 0) {
    console.error("Error: Total stories must be a positive number");
    return NextResponse.json(
      { error: "Total stories must be a positive number" },
      { status: 400 }
    );
  }

  try {
    const [purchase] = await OneTimePurchasesService.createOneTimePurchase({
      userUuid,
      type,
      totalStories,
      storiesLeft: totalStories,
      storeProductId,
      storeTransactionId,
      storeOriginalTransactionId,
      expiryTimeMillis,
      receipt,
    });
    console.log(
      `Successfully created one-time purchase for user ${userUuid} with ${totalStories} stories`
    );
    return NextResponse.json(purchase, { status: 201 });
  } catch (error) {
    console.error(`Error creating one-time purchase: ${error}`);
    return NextResponse.json(
      { error: "Error creating one-time purchase" },
      { status: 500 }
    );
  }
};

export const PUT = async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) {
    console.error("Error: Purchase ID is required");
    return NextResponse.json(
      { error: "Purchase ID is required" },
      { status: 400 }
    );
  }

  const body = await req.json();

  try {
    const [updatedPurchase] =
      await OneTimePurchasesService.updateOneTimePurchase(id, body);
    console.log(`Successfully updated one-time purchase with ID ${id}`);
    return NextResponse.json(updatedPurchase, { status: 200 });
  } catch (error) {
    console.error(`Error updating one-time purchase: ${error}`);
    return NextResponse.json(
      { error: "Error updating one-time purchase" },
      { status: 500 }
    );
  }
};
