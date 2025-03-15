import { NextResponse } from "next/server";
import { type NextRequest } from "next/server";

export const GET = async (req: NextRequest) => {
  return NextResponse.json(
    {
      ios: [
        {
          version: "1.0.7",
          build: ["74"],
          isShowTopUpPlanSelectionInMySubscription: false,
        },
        {
          version: "1.0.8",
          build: ["75", "76"],
          isShowTopUpPlanSelectionInMySubscription: false,
        },
      ],
      android: [
        {
          version: "1.0.2",
          build: ["18"],
          isShowTopUpPlanSelectionInMySubscription: false,
        },
        {
          version: "1.0.3",
          build: ["19", "20"],
          isShowTopUpPlanSelectionInMySubscription: true,
        },
      ],
    },
    { status: 200 }
  );
};
