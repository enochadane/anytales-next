//import { timestamp, mysqlTable, varchar, json } from "drizzle-orm/mysql-core";
import { uuid, varchar, pgTable, timestamp, json } from "drizzle-orm/pg-core";

export const Users = pgTable("users", {
  uuid: uuid("uuid").defaultRandom().primaryKey(),
  email: varchar("email", { length: 255 }),
  phone: varchar("phone", { length: 255 }),
  firstName: varchar("firstName", { length: 255 }),
  lastName: varchar("lastName", { length: 255 }),
  extraDetails: json("extraDetails"),
  profiles: json("profiles"),
  favorites: json("favorites"),
  createdAt: timestamp("createdAt", { precision: 6, withTimezone: true }),
  updatedAt: timestamp("updatedAt", { precision: 6, withTimezone: true }),
});
