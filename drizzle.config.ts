import type { Config } from "drizzle-kit";

require("dotenv").config({
  path: ".env.local",
});

export default {
  schema: "./schemas/*.ts",
  dbCredentials: {
    connectionString: process.env.POSTGRES_DB_URL as string,
  },
  out: "./drizzle/",
  driver: "pg",
} satisfies Config;
