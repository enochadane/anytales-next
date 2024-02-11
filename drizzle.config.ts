import type { Config } from "drizzle-kit";

require('dotenv').config({
    path: '.env.local'
  });

export default {
    schema: "./schemas/*.ts",
    dbCredentials: {
        uri: process.env.DATABASE_URL as string,
    },
    out: "./drizzle/",
    driver: "mysql2",
  } satisfies Config;

  