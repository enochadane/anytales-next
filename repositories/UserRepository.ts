import { Users } from "@/schemas/users";
import { eq, desc, isNull, inArray, and} from "drizzle-orm";
import { drizzle } from "drizzle-orm/planetscale-serverless";
import { connect } from "@planetscale/database";
import moment from 'moment';

const connection = connect({
  host: process.env["DATABASE_HOST"],
  username: process.env["DATABASE_USERNAME"],
  password: process.env["DATABASE_PASSWORD"],
});

export class UserRepository {
  db: any
  constructor() {
    this.db = drizzle(connection);
  }  

  getUserInfo = async (searchParams: any) => {
    const tableWhere = [] as any;
    const uuid = searchParams.get('uuid');
    if (uuid) {
      tableWhere.push(eq(Users['uuid'], uuid));
    }
    const result = await this.db.select().from(Users).where(and(...tableWhere));
    return result;
  }

  addUser = async (userData: any) => {
    userData['createdAt'] = new Date(moment().toISOString());
    userData['updatedAt'] = new Date(moment().toISOString());
    const result = await this.db.insert(Users).values(userData);
    return result;
  }

  updateUser = async (userData: any) => {
    userData['updatedAt'] = new Date(moment().toISOString());
    const result = await this.db.update(Users).set(userData).where(eq(Users.uuid, userData.uuid));
    return result;
  }

  deleteUser = async (uuid: any) => {
    const result = await this.db.delete(Users).where(eq(Users.uuid, uuid));
  }
}