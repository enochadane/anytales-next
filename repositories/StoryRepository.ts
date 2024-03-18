import { Stories } from "@/schemas/stories";
import { Pages } from "@/schemas/pages";
import { eq, desc, isNull, inArray, and} from "drizzle-orm";
import { drizzle } from "drizzle-orm/planetscale-serverless";
import { connect } from "@planetscale/database";
import moment from 'moment';
import { v4 as uuidv4 } from 'uuid';

const connection = connect({
  host: process.env["DATABASE_HOST"],
  username: process.env["DATABASE_USERNAME"],
  password: process.env["DATABASE_PASSWORD"],
});

export class StoryRepository {
  db: any
  constructor() {
    this.db = drizzle(connection);
  }
  
  addStory = async (storyData: any, pages: any) => {
    const storyUuid = uuidv4();
    const result = await this.db.insert(Stories).values({
        uuid: storyUuid,
        childName: storyData['Child Name'],
        gender: storyData['Gender'],
        age: storyData['Age'],
        parentGoal: storyData['Parent\'s Goal'],
        prompt: storyData['Provide a brief story description'],
        email: storyData['Email Address to send to'],
        style: storyData['Style'],
        createdAt: new Date(moment().toISOString()),
        updatedAt: new Date(moment().toISOString())        
    });
    console.log(pages);
    for (const pageInd in pages) {
        let page = pages[pageInd];
        await this.db.insert(Pages).values({
            uuid: uuidv4(),
            storyUuid: storyUuid,
            pageNum: page[<any>'Page Number'],
            imgUrl: page[<any>'URL'],
            imagePrompt: page[<any>'Image Prompt'],
            pageText: page[<any>'Story'],
            title: page[<any>'Title'],
            createdAt: new Date(moment().toISOString()),
            updatedAt: new Date(moment().toISOString())            
        });
    }
    return storyUuid;
  }

  getStoryInfo = async (storyUuid: any) => {
    const storyResults = await this.db.select().from(Stories).where(eq(Stories['uuid'], storyUuid));
    let pageResults
    if (storyResults) {
        pageResults = await this.db.select().from(Pages).where(eq(Pages['storyUuid'], storyUuid));
    }

    return {"story": storyResults, "pages": pageResults};
  }
  
}