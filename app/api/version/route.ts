import { NextResponse } from "next/server";
import { type NextRequest } from "next/server";

export const GET = async (req: NextRequest) => {
  return NextResponse.json(
    {
      ios: [
        {
          version: "1.0.1",
          build: ["61"],
          isShowTopUpPlanSelectionInMySubscription: false,
        },
        {
          version: "1.0.2",
          build: ["62", "63"],
          isShowTopUpPlanSelectionInMySubscription: false,
        },
        {
          version: "1.0.3",
          build: ["64", "65"],
          isShowTopUpPlanSelectionInMySubscription: true,
        },
      ],
      android: [
        {
          version: "1.0.0",
          build: ["10", "12"],
          isShowTopUpPlanSelectionInMySubscription: true,
        },
      ],
    },
    { status: 200 }
  );
};
