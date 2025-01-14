import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

const isTest = process.env.NODE_ENV === "test" ? true : false;
const DB_URL = isTest
  ? process.env.POSTGRES_DB_URL_TEST
  : process.env.POSTGRES_DB_URL;

console.log("environment test : ", isTest);

const connection = neon(DB_URL as string);
const db = drizzle(connection);

export { db };
