import { NextRequest, NextResponse } from "next/server";
import OneTimePurchasesService from "@/services/OneTimePurchaseService";
import { PurchaseType } from "@/schemas/oneTimePurchases";

export const GET = async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const userUuid = searchParams.get("userUuid");

  if (!userUuid) {
    return NextResponse.json(
      { error: "User UUID is required" },
      { status: 400 }
    );
  }

  try {
    const purchases = await OneTimePurchasesService.getOneTimePurchases(
      userUuid
    );
    return NextResponse.json(purchases);
  } catch (error) {
    return NextResponse.json(
      { error: "Error fetching one-time purchases" },
      { status: 500 }
    );
  }
};

export const POST = async (req: Request) => {
  const body = await req.json();

  const { userUuid, type, totalStories } = body;

  if (!userUuid || !type || !totalStories) {
    return NextResponse.json(
      { error: "All fields are required" },
      { status: 400 }
    );
  }

  if (!PurchaseType.enumValues.includes(type)) {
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
    return NextResponse.json(
      { error: "Total stories must be a positive number" },
      { status: 400 }
    );
  }

  try {
    const purchase = await OneTimePurchasesService.createOneTimePurchase({
      userUuid,
      type,
      totalStories,
      storiesLeft: totalStories,
    });
    return NextResponse.json(purchase, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Error creating one-time purchase" },
      { status: 500 }
    );
  }
};

export const PUT = async (
  req: Request,
  { params }: { params: { id: string } }
) => {
  const body = await req.json();
  const { id } = params;

  if (!id) {
    return NextResponse.json(
      { error: "Purchase ID is required" },
      { status: 400 }
    );
  }

  try {
    const updatedPurchase = await OneTimePurchasesService.updateOneTimePurchase(
      id,
      body
    );
    return NextResponse.json(updatedPurchase, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: "Error updating one-time purchase" },
      { status: 500 }
    );
  }
};
