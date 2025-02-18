import { NextResponse } from "next/server";
import { type NextRequest } from "next/server";

export const GET = async (req: NextRequest) => {
  return NextResponse.json(
    {
      ios: [
        {
          version: "1.0.0",
          build: ["60"],
          isShowTopUpPlanSelectionInMySubscription: true,
        },
        {
          version: "1.0.1",
          build: ["61", "62"],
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
