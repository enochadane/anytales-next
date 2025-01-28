import { Stories } from "@/schemas/stories";
import { Pages } from "@/schemas/pages";
import { Settings } from "@/schemas/settings";
import {
  eq,
  asc,
  and,
  gt,
  lt,
  sql,
  desc,
  inArray,
  isNotNull,
} from "drizzle-orm";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import moment from "moment";
import { v4 as uuidv4 } from "uuid";

import { UserRepository } from "@/repositories/UserRepository";
import SubscriptionRepository from "@/repositories/SubscriptionRepository";
import OneTimePurchasesRepository from "@/repositories/OneTimePurchaseRepository";

const connection = neon(process.env.POSTGRES_DB_URL as string);

export class StoryRepository {
  db: any;
  constructor() {
    this.db = drizzle(connection);
  }
  static subscriptionRepository = new SubscriptionRepository();
  static oneTimePurchaseRepository = new OneTimePurchasesRepository();

  getStoryPrompts = async (engine: any) => {
    return await this.db
      .select()
      .from(Settings)
      .where(eq(Settings.engine, engine));
  };

  getPageByGenerationId = async (generationId: string) => {
    return await this.db
      .select()
      .from(Pages)
      .where(eq(Pages.imgUrl, generationId));
  };

  updateSettings = async (data: any) => {
    data["createdAt"] = new Date(moment(data.createdAt).toISOString());
    data["updatedAt"] = new Date(moment(data.updatedAt).toISOString());
    console.log("Update Settings");
    console.log(data);
    let elementJson = [];
    for (let e = 1; e <= 4; e++) {
      if (data["leonardoelement_" + e]) {
        elementJson.push({
          akUUID: data["leonardoelement_" + e],
          weight: parseFloat(data["leonardoweight_" + e]),
        });
      }
      delete data["leonardoelement_" + e];
      delete data["leonardoweight_" + e];
    }
    console.log(elementJson);

    data["leonardoelements"] = elementJson;
    console.log(data);

    return await this.db
      .update(Settings)
      .set(data)
      .where(eq(Settings.uuid, data.uuid));
  };

  addAudioTimestamps = async (
    storyUuid: string,
    timestamps: object[],
    pageNum: number
  ) => {
    await this.db
      .update(Pages)
      .set({ timestamps: timestamps })
      .where(and(eq(Pages.storyUuid, storyUuid), eq(Pages.pageNum, pageNum)));
  };

  setAudioPage = async (storyUuid: string, pageNum: number) => {
    await this.db
      .update(Pages)
      .set({
        audiourl: `https://anytalesdev-stories.s3.us-west-2.amazonaws.com/${storyUuid}/page${pageNum}.mp3`,
      })
      .where(and(eq(Pages.storyUuid, storyUuid), eq(Pages.pageNum, pageNum)));
  };

  updateGenerationId = async (
    generationId: string,
    storyUuid: string,
    pageNum: number
  ) => {
    await this.db
      .update(Pages)
      .set({ imgUrl: generationId })
      .where(and(eq(Pages.storyUuid, storyUuid), eq(Pages.pageNum, pageNum)));
  };

  getUserFavorites = async (userUuid: any) => {
    const userDB = new UserRepository();

    const userInfo = await userDB.getUserByUuid(userUuid);

    const userFavorites = userInfo[0].favorites;

    let favStories;
    if (userFavorites) {
      favStories = await this.getMultipleStoryInfo(userFavorites);
    }

    return favStories;
  };

  addAudioLength = async (
    storyUuid: string,
    seconds: number,
    pageNum: number
  ) => {
    await this.db
      .update(Stories)
      .set({ audioLength: sql`${Stories.audioLength} + ${seconds}` })
      .where(eq(Stories.uuid, storyUuid));

    await this.db
      .update(Pages)
      .set({ audioLength: seconds })
      .where(and(eq(Pages.storyUuid, storyUuid), eq(Pages.pageNum, pageNum)));
  };

  updateImageUrl = async (generationId: any, url: string) => {
    await this.db
      .update(Pages)
      .set({ imgUrl: url })
      .where(eq(Pages.imgUrl, generationId));
  };

  addStory = async (
    storyData: any,
    pages: any,
    errors: any,
    userUuid?: any,
    hasUsedFreeStory?: any,
    hasUnlimitedAccess?: any
  ) => {
    let storyUuid = storyData["uuid"];
    if (!storyUuid) storyUuid = uuidv4();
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
      profileUuid: storyData["profileUuid"] ? storyData["profileUuid"] : "",
      createdAt: new Date(moment().toISOString()),
      updatedAt: new Date(moment().toISOString()),
    });
    for (const pageInd in pages) {
      let page = pages[pageInd];
      console.log(page);
      await this.db.insert(Pages).values({
        uuid: uuidv4(),
        storyUuid: storyUuid,
        pageNum: page[<any>"Page Number"],
        imgUrl: page[<any>"url"],
        imagePrompt: page[<any>"text"],
        pageText: page[<any>"Story Text"],
        title: page[<any>"Title"],
        createdAt: new Date(moment().toISOString()),
        updatedAt: new Date(moment().toISOString()),
      });
    }

    console.log("Story count check");
    console.log(`Has Free Story: ${hasUsedFreeStory} - User UUID: ${userUuid}`);
    if (userUuid && !hasUnlimitedAccess) {
      if (!hasUsedFreeStory) {
        console.log("Mark Free Story as Used");
        await this.markFreeStoryAsUsed(userUuid);
      } else {
        console.log("Deduct Story Count");
        await this.deductStoryCount(userUuid);
      }
    }

    return storyUuid;
  };

  updateStatus = async (storyUuid: string, status: string) => {
    await this.db
      .update(Stories)
      .set({ status: status })
      .where(eq(Stories.uuid, storyUuid));
  };

  updatePublic = async (storyUuid: string, isPublic: boolean) => {
    await this.db
      .update(Stories)
      .set({ public: isPublic })
      .where(eq(Stories.uuid, storyUuid));
  };

  getStoryList = async (
    email: any,
    timestamp: any,
    direction: string,
    profileUuid: any
  ) => {
    const limit = 20;
    let sort = desc(Stories["createdAt"]);
    let tsWhere = lt(Stories["createdAt"], new Date(timestamp));
    if (direction.toLowerCase() == "asc") {
      sort = asc(Stories["createdAt"]);
      tsWhere = gt(Stories["createdAt"], new Date(timestamp));
    }

    let baseWhere = eq(Stories["email"], email);
    if (profileUuid) {
      if (profileUuid === "0291a08d-ae07-48bd-9511-8940280a8dee") {
        //BiblioStax profile
        baseWhere = isNotNull(Stories["uuid"]);
      } else {
        baseWhere = eq(Stories["profileUuid"], profileUuid);
      }
    }

    const storyResults = await this.db
      .select()
      .from(Stories)
      .where(and(baseWhere, tsWhere))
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

  setAudioInProgress = async (storyUuid: any) => {
    await this.db
      .update(Stories)
      .set({ audioStatus: "inprogress" })
      .where(eq(Stories.uuid, storyUuid));
    await this.db
      .update(Stories)
      .set({ audioLength: 0 })
      .where(eq(Stories.uuid, storyUuid));
  };

  setAudioCompleted = async (storyUuid: any) => {
    await this.db
      .update(Stories)
      .set({ audioStatus: "complete" })
      .where(eq(Stories.uuid, storyUuid));
  };

  getMultipleStoryInfo = async (storyUuid: any[]) => {
    const storyResults = await this.db
      .select()
      .from(Stories)
      .where(inArray(Stories["uuid"], storyUuid));

    const storyInfoPromises = storyResults.map(async (story: any) => {
      return this.db
        .select()
        .from(Pages)
        .where(eq(Pages["storyUuid"], story.uuid))
        .orderBy(Pages["pageNum"])
        .then((pageResults: any) => {
          return { story: story, pages: pageResults };
        });
    });

    const storyInfo = await Promise.all(storyInfoPromises);
    console.log(storyInfo);
    return storyInfo;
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
        .orderBy(Pages["pageNum"])
        .where(eq(Pages["storyUuid"], storyUuid));
    }

    return { story: storyResults, pages: pageResults };
  };

  updatePublished = async (storyUuid: string, isPublished: boolean) => {
    await this.db
      .update(Stories)
      .set({ published: isPublished })
      .where(eq(Stories.uuid, storyUuid));
  };

  async hasUsedFreeStory(userUuid: string): Promise<boolean> {
    const userRepository = new UserRepository();
    const [user] = await userRepository.getUserByUuid(userUuid);
    return user.hasUsedFreeStory;
  }

  async markFreeStoryAsUsed(userUuid: string): Promise<void> {
    const userRepository = new UserRepository();
    await userRepository.markFreeStoryAsUsed(userUuid);
  }

  async deductStoryCount(userUuid: string): Promise<void> {
    const subscriptionStoriesLeft =
      await StoryRepository.subscriptionRepository.getStoriesLeftByUser(
        userUuid
      );
    console.log("subscriptionStoriesLeft: " + subscriptionStoriesLeft);
    if (subscriptionStoriesLeft > 0) {
      await StoryRepository.subscriptionRepository.reduceStoriesLeft(userUuid);
    } else {
      await StoryRepository.oneTimePurchaseRepository.reduceStoriesLeft(
        userUuid
      );
    }
  }

  async hasUnlimitedAccess(userUuid: string): Promise<boolean> {
    const userRepository = new UserRepository();
    const [user] = await userRepository.getUserByUuid(userUuid);
    return user.hasUnlimitedAccess;
  }
}
