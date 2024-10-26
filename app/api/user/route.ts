import { NextResponse } from "next/server";
import { type NextRequest } from "next/server";

import { UserRepository } from "@/repositories/UserRepository";

// To handle a GET request to /api
export const GET = async (req: NextRequest) => {
  console.log(req.nextUrl.searchParams);
  const userDB = new UserRepository();
  const userObj = await userDB.getUserInfo(req.nextUrl.searchParams);
  return NextResponse.json({ user: userObj[0] }, { status: 200 });
};

export const PUT = async (req: Request) => {
  const userDB = new UserRepository();
  const data = await req.json();
  const insResult = await userDB.addUser(data);
  console.log(insResult);
  const userObj = await userDB.getUserByUuid(data.uuid);

  return NextResponse.json(
    { message: "success", user: userObj[0] },
    { status: 200 }
  );
};

export const POST = async (req: Request) => {
  const userDB = new UserRepository();
  const data = await req.json();
  const updResult = await userDB.updateUser(data);
  console.log(updResult);
  const userObj = await userDB.getUserByUuid(data.uuid);
  return NextResponse.json(
    { message: "success", user: userObj[0] },
    { status: 200 }
  );
};

export const DELETE = async (req: Request) => {
  const userDB = new UserRepository();
  const data = await req.json();
  const insResult = await userDB.deleteUser(data.uuid);
  return NextResponse.json({ message: "success" }, { status: 200 });
};
