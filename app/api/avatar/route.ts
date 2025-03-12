import { type NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { AvatarRepository } from "@/repositories/AvatarRepository";

const avatarDB = new AvatarRepository();

export const GET = async (req: NextRequest) => {
  const avatars = await avatarDB.getAllAvatars();

  return NextResponse.json(
    { message: "success", avatars: avatars },
    { status: 200 }
  );
};
