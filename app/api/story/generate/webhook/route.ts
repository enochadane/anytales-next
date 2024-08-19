import { NextResponse } from "next/server";

export const POST = async (req: Request) => {
  const data = await req.json();
  console.log("Webhook POST");
  console.log(data);
  console.log(data.images);

  return NextResponse.json({ message: "success" }, { status: 200 });
};
