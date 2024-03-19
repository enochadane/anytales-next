import { NextResponse } from "next/server";
import { type NextRequest } from 'next/server'

import { StoryRepository } from '@/repositories/StoryRepository';


// To handle a GET request to /api
export const GET = async (req: NextRequest) => {
    console.log(req.nextUrl.searchParams);
    const storyDB = new StoryRepository();
    let searchUuid = req.nextUrl.searchParams.get('uuid');
    console.log(searchUuid);
    let searchEmail = req.nextUrl.searchParams.get('email');
    let page = parseInt(req.nextUrl.searchParams.get('page') as string, 10);
    if (!page) page = 0;
    if (searchUuid) {
        const storyObj = await storyDB.getStoryInfo(searchUuid);
        return NextResponse.json({ story:  storyObj}, { status: 200 });
    } else if (searchEmail) {
        const storyObj = await storyDB.getStoryList(searchEmail, page);
        const stories = storyObj.stories;
        return NextResponse.json({ stories }, { status: 200 });

    }
}

export const PUT = async (req: Request) => {
    const storyDB = new StoryRepository();
    const data = await req.json();
    const storyUuid = await storyDB.addStory(data.story, data.pages);
    return NextResponse.json({ 'message': 'success', 'storyUuid': storyUuid}, { status: 200 });
}