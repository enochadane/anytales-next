import { NextRequest, NextResponse } from "next/server";

import { UserRepository } from "@/repositories/UserRepository";

// To handle a GET request to /api
export const GET = async (
  req: NextRequest,
  { params }: { params: { userUuid: string } }
) => {
  let searchUuid = params.userUuid;

  const userDB = new UserRepository();
  const userObj = await userDB.getUserByUuid(searchUuid);
  return NextResponse.json({ user: userObj }, { status: 200 });
};
