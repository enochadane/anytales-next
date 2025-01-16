import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

export function neonDBConnectionFactory() {
  const connection = neon(process.env.POSTGRES_DB_URL!);
  const db = drizzle(connection);

  return { db };
}
