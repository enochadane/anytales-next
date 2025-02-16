import { NextResponse } from "next/server";
import { type NextRequest } from "next/server";

export const GET = async (req: NextRequest) => {
  return NextResponse.json(
    {
      ios: [
        {
          version: "1.0.0",
          build: ["10", "12"],
          isShowTopUpPlanSelectionInMySubscription: false,
        },
      ],
      android: [
        {
          version: "1.0.0",
          build: ["10", "12"],
          isShowTopUpPlanSelectionInMySubscription: false,
        },
      ],
    },
    { status: 200 }
  );
};
