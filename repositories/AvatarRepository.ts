import { Avatars } from "@/schemas/avatars";
import { eq, desc, isNull, inArray, and } from "drizzle-orm";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import moment from "moment";
import { v4 as uuidv4 } from "uuid";

const connection = neon(process.env.POSTGRES_DB_URL as string);

export class AvatarRepository {
  db: any;
  constructor() {
    this.db = drizzle(connection);
  }

  getAvatarByUuid = async (uuid: any) => {
    const result = await this.db
      .select()
      .from(Avatars)
      .where(and(eq(Avatars["uuid"], uuid)));
    return result;
  };

  updateAllAvatars = async (avatarObj: any) => {
    const updatePromises = Object.values(avatarObj).map((avatar: any) => {
      return this.db
        .update(Avatars)
        .set(avatar)
        .where(eq(Avatars.uuid, avatar.uuid));
    });
    const updateResponses = await Promise.all(updatePromises);
    return updateResponses;
  };

  getAllAvatars = async () => {
    const result = await this.db.select().from(Avatars);

    const processedAvatars = {} as any;

    result.forEach((res: any) => {
      processedAvatars[res.uuid] = res;
    });

    return processedAvatars;
  };

  addAvatar = async (filename: string) => {
    const result = await this.db
      .insert(Avatars)
      .values({ filename: filename, uuid: uuidv4() })
      .onConflictDoNothing();
    console.log(`Add Avatar Results ${JSON.stringify(result)}`);
    return result;
  };

  updateAvatar = async (
    uuid: any,
    haircolor: string,
    eyecolor: string,
    skincolor: string,
    keywords: string
  ) => {
    const result = await this.db
      .update(Avatars)
      .set({
        haircolor: haircolor,
        eyecolor: eyecolor,
        skincolor: skincolor,
        keywords: keywords,
      })
      .where(eq(Avatars.uuid, uuid));
  };
}
