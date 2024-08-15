import { NextResponse } from "next/server";

export const POST = async (req: Request) => {
  const data = await req.json();
  console.log("POST");
  console.log(data);

  return NextResponse.json({ message: "success" }, { status: 200 });
};
