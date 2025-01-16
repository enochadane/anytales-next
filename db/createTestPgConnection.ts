import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import pkg from "pg";

const { Pool } = pkg;

export function testConnectionFactory() {
  const pool = new Pool({
    connectionString: process.env.POSTGRES_DB_URL_TEST,
  });
  const db = drizzle({ client: pool });

  return { db };
}
