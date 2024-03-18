import { NextResponse } from "next/server";
import { type NextRequest } from 'next/server'

import { StoryRepository } from '@/repositories/StoryRepository';


// To handle a GET request to /api
export const GET = async (req: NextRequest) => {
    console.log(req.nextUrl.searchParams);
    const storyDB = new StoryRepository();
    const storyObj = await storyDB.getStoryInfo(req.nextUrl.searchParams.get('uuid'));
  return NextResponse.json({ story:  storyObj}, { status: 200 });
}

export const PUT = async (req: Request) => {
    const storyDB = new StoryRepository();
    const data = await req.json();
    const storyUuid = await storyDB.addStory(data.story, data.pages);
    return NextResponse.json({ 'message': 'success', 'storyUuid': storyUuid}, { status: 200 });
}