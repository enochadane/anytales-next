import { NextResponse } from "next/server";
import { type NextRequest } from "next/server";

export const GET = async (req: NextRequest) => {
  return NextResponse.json(
    {
      ios: [
        {
          version: "1.0.5",
          build: ["71"],
          isShowTopUpPlanSelectionInMySubscription: false,
        },
        {
          version: "1.0.6",
          build: ["72", "73"],
          isShowTopUpPlanSelectionInMySubscription: false,
        },
      ],
      android: [
        {
          version: "1.0.1",
          build: ["16"],
          isShowTopUpPlanSelectionInMySubscription: false,
        },
        {
          version: "1.0.2",
          build: ["17", "18"],
          isShowTopUpPlanSelectionInMySubscription: false,
        },
      ],
    },
    { status: 200 }
  );
};
