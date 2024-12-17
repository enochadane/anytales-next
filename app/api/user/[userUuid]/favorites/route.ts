import { NextRequest, NextResponse } from "next/server";

import { StoryRepository } from "@/repositories/StoryRepository";

// To handle a GET request to /api
export const GET = async (
  req: NextRequest,
  { params }: { params: { userUuid: string } }
) => {
  let searchUuid = params.userUuid;

  const storyDB = new StoryRepository();
  const stories = await storyDB.getUserFavorites(searchUuid);
  return NextResponse.json({ stories: stories }, { status: 200 });
};
