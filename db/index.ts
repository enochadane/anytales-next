import { neonDBConnectionFactory } from "@/db/createNeonDBConnection";
import { testConnectionFactory } from "@/db/createTestPgConnection";

const isTest = process.env.NODE_ENV === "test" ? true : false;
console.log("environment test : ", isTest);

const { db } = isTest ? testConnectionFactory() : neonDBConnectionFactory();

export { db };
