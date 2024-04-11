import { Stories } from "@/schemas/stories";
import { Pages } from "@/schemas/pages";
import { eq, asc, and, gt } from "drizzle-orm";
import { drizzle } from "drizzle-orm/planetscale-serverless";
import { connect } from "@planetscale/database";
import moment from "moment";
import { v4 as uuidv4 } from "uuid";

const connection = connect({
  host: process.env["DATABASE_HOST"],
  username: process.env["DATABASE_USERNAME"],
  password: process.env["DATABASE_PASSWORD"],
});

export class StoryRepository {
  db: any;
  constructor() {
    this.db = drizzle(connection);
  }

  addStory = async (storyData: any, pages: any) => {
    const storyUuid = uuidv4();
    const result = await this.db.insert(Stories).values({
      uuid: storyUuid,
      childName: storyData["childName"],
      gender: storyData["gender"],
      age: storyData["age"],
      parentGoal: storyData["parentGoal"],
      prompt: storyData["prompt"],
      email: storyData["email"],
      style: storyData["style"],
      audioStyle: storyData["audioStyle"],
      title: storyData["title"],
      createdAt: new Date(moment().toISOString()),
      updatedAt: new Date(moment().toISOString()),
    });
    console.log(pages);
    for (const pageInd in pages) {
      let page = pages[pageInd];
      await this.db.insert(Pages).values({
        uuid: uuidv4(),
        storyUuid: storyUuid,
        pageNum: page[<any>"Page Number"],
        imgUrl: page[<any>"URL"],
        imagePrompt: page[<any>"Image Prompt"],
        pageText: page[<any>"Story"],
        title: page[<any>"Title"],
        createdAt: new Date(moment().toISOString()),
        updatedAt: new Date(moment().toISOString()),
      });
    }
    return storyUuid;
  };

  getStoryList = async (email: any, timestamp: any) => {
    const limit = 20;
    const sort = asc(Stories["createdAt"]);
    const storyResults = await this.db
      .select()
      .from(Stories)
      .where(
        and(
          eq(Stories["email"], email),
          gt(Stories["createdAt"], new Date(timestamp))
        )
      )
      .orderBy(sort)
      .limit(limit);
    console.log(email);
    console.log(storyResults);
    let processedStoryResults = <any>[];
    for (const storyInd in storyResults) {
      const pageResults = await this.db
        .select()
        .from(Pages)
        .where(eq(Pages["storyUuid"], storyResults[storyInd].uuid))
        .orderBy(Pages["pageNum"]);
      processedStoryResults.push({
        story: storyResults[storyInd],
        pages: pageResults,
      });
    }

    return { stories: processedStoryResults };
  };

  getStoryInfo = async (storyUuid: any) => {
    const storyResults = await this.db
      .select()
      .from(Stories)
      .where(eq(Stories["uuid"], storyUuid));
    let pageResults;
    if (storyResults) {
      pageResults = await this.db
        .select()
        .from(Pages)
        .where(eq(Pages["storyUuid"], storyUuid));
    }

    return { story: storyResults, pages: pageResults };
  };
}
