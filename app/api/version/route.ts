import { NextResponse } from "next/server";
import { type NextRequest } from "next/server";

export const GET = async (req: NextRequest) => {
  return NextResponse.json(
    {
      ios: [
        {
          version: "1.0.3",
          build: ["67"],
          isShowTopUpPlanSelectionInMySubscription: false,
        },
        {
          version: "1.0.4",
          build: ["70"],
          isShowTopUpPlanSelectionInMySubscription: false,
        },
        {
          version: "1.0.5",
          build: ["71", "72"],
          isShowTopUpPlanSelectionInMySubscription: true,
        },
      ],
      android: [
        {
          version: "1.0.0",
          build: ["14"],
          isShowTopUpPlanSelectionInMySubscription: false,
        },
        {
          version: "1.0.1",
          build: ["15", "16"],
          isShowTopUpPlanSelectionInMySubscription: true,
        },
      ],
    },
    { status: 200 }
  );
};
