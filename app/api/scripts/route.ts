import { NextResponse } from "next/server";
import { type NextRequest } from "next/server";

// import { LambdaClient, InvokeCommand } from "@aws-sdk/client-lambda";

// To handle a GET request to /api
export const GET = async (req: NextRequest) => {
  // const client = new LambdaClient();
  const input = {
    FunctionName: "generateImages",
    Payload: JSON.stringify({ test: 'value' }),
    Qualifier: "1",
  };

  try {
    // const command = new InvokeCommand(input);
    // const response = await client.send(command);
    return NextResponse.json({ input }, { status: 200 });
  } catch (error) {
    console.error('Error invoking Lambda function:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
};
