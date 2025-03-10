import { Users } from "@/schemas/users";
import { eq, and } from "drizzle-orm";
import moment from "moment";
import { db } from "@/db/index";

export class UserRepository {
  db: any;
  constructor() {
    this.db = db;
  }

  addUserFavorites = async (userUuid: any, storyUuid: any) => {
    const userInfo = await this.getUserByUuid(userUuid);
    let userFavorites = userInfo[0].favorites;
    if (!userFavorites) userFavorites = [];
    if (userFavorites.indexOf(storyUuid) < 0) {
      userFavorites.push(storyUuid);
    }
    await this.db
      .update(Users)
      .set({ favorites: userFavorites })
      .where(eq(Users.uuid, userUuid));

    return;
  };

  removeUserFavorite = async (userUuid: any, storyUuid: any) => {
    const userInfo = await this.getUserByUuid(userUuid);
    let userFavorites = userInfo[0].favorites;
    const storyInd = userFavorites.indexOf(storyUuid);
    if (storyInd >= 0) {
      userFavorites.splice(storyInd, 1);
    }
    await this.db
      .update(Users)
      .set({ favorites: userFavorites })
      .where(eq(Users.uuid, userUuid));

    return;
  };

  getUserByUuid = async (uuid: any) => {
    const result = await this.db
      .select()
      .from(Users)
      .where(and(eq(Users["uuid"], uuid)));
    return result;
  };
  getUserInfo = async (searchParams: any) => {
    const tableWhere = [] as any;
    const uuid = searchParams.get("uuid");
    const email = searchParams.get("email");
    if (uuid) {
      tableWhere.push(eq(Users["uuid"], uuid));
    }
    if (email) {
      tableWhere.push(eq(Users["email"], email));
    }
    const result = await this.db
      .select()
      .from(Users)
      .where(and(...tableWhere));
    return result;
  };

  addUser = async (userData: any) => {
    userData["createdAt"] = new Date(moment().toISOString());
    userData["updatedAt"] = new Date(moment().toISOString());
    if (userData["fullName"]) {
      const nameParts = userData["fullName"].split(" ");
      if (nameParts) {
        userData["firstName"] = nameParts[0];
        nameParts.shift();
        userData["lastName"] = nameParts.join(" ");
      }
      delete userData["fullName"];
    }
    const result = await this.db.insert(Users).values(userData);
    return result;
  };

  updateUser = async (userData: any) => {
    userData["updatedAt"] = new Date(moment().toISOString());
    if (userData["fullName"]) {
      const nameParts = userData["fullName"].split(" ");
      if (nameParts) {
        userData["firstName"] = nameParts[0];
        nameParts.shift();
        userData["lastName"] = nameParts.join(" ");
      }
      delete userData["fullName"];
      console.log("Update");
      console.log(userData);
    }
    const result = await this.db
      .update(Users)
      .set(userData)
      .where(eq(Users.uuid, userData.uuid));
    return result;
  };

  markFreeStoryAsUsed = async (uuid: string) => {
    const result = await this.db
      .update(Users)
      .set({ hasUsedFreeStory: true })
      .where(eq(Users.uuid, uuid));
    return result;
  };

  reduceFreeStoriesLeft = async (uuid: string) => {
    const user = await this.db
      .select({ freeStoriesLeft: Users.freeStoriesLeft })
      .from(Users)
      .where(eq(Users.uuid, uuid))
      .limit(1);

    if (!user.length) {
      throw new Error("User not found");
    }

    const currentCount = user[0].freeStoriesLeft;

    await this.db
      .update(Users)
      .set({ freeStoriesLeft: currentCount - 1 })
      .where(eq(Users.uuid, uuid));
  };

  async updateHasUnlimitedAccess(userUuid: string, value: boolean) {
    return this.db
      .update(Users)
      .set({ hasUnlimitedAccess: value })
      .where(eq(Users.uuid, userUuid));
  }

  deleteUser = async (uuid: any) => {
    const result = await this.db.delete(Users).where(eq(Users.uuid, uuid));
  };
}
