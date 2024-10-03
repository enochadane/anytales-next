import { NextResponse } from "next/server";
import { type NextRequest } from "next/server";

import AWS from "aws-sdk";
import { LambdaClient, InvokeCommand } from "@aws-sdk/client-lambda";
// To handle a GET request to /api
export const GET = async (req: NextRequest) => {
  console.log(req.nextUrl.searchParams);
  console.log("Env");
  console.log(process.env);

  AWS.config.update({
    region: process.env.AWS_REGION,
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
  });

  const client = new LambdaClient();
  const input = {
    FunctionName: "generateImages",
    Payload: "{'test': 'value'}",
    Qualifier: "1",
  };
  console.log(input);

  const command = new InvokeCommand(input);
  const response = await client.send(command);

  return NextResponse.json({ response }, { status: 200 });
};
