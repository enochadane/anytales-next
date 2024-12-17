import { NextRequest, NextResponse } from "next/server";
import { UserRepository } from "@/repositories/UserRepository";

export const POST = async (
  req: NextRequest,
  { params }: { params: { storyUuid: string } }
) => {
  const userDB = new UserRepository();
  const data = await req.json();
  console.log("Log status");
  console.log(`Data: ${JSON.stringify(data)}`);

  if (data.action == "add") {
    await userDB.addUserFavorites(data.userUuid, params.storyUuid);
  } else if (data.action == "remove") {
    await userDB.removeUserFavorite(data.userUuid, params.storyUuid);
  }
  return NextResponse.json({ status: "Done" }, { status: 200 });
};
