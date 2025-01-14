import type { Config } from "drizzle-kit";

require("dotenv").config({
  path: ".env.local",
});

const isTest = process.env.NODE_ENV === "test" ? true : false;
console.log("environment test : ", isTest);

export default {
  out: "./drizzle/",
  schema: "./schemas/*.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: isTest
      ? process.env.POSTGRES_DB_URL_TEST!
      : process.env.POSTGRES_DB_URL!,
  },
} satisfies Config;
