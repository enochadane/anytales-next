import { timestamp, mysqlTable, varchar, json } from "drizzle-orm/mysql-core";
import { sql } from "drizzle-orm";

export const Users = mysqlTable("users", {
    uuid: varchar('uuid', { length: 48 }).primaryKey(),    
    email: varchar('email', {length: 255}),
    phone: varchar('phone', {length: 255}),
    firstName: varchar('firstName', {length: 255}),
    lastName: varchar('lastName', {length: 255}),
    extraDetails: json('extraDetails'),
    createdAt: timestamp('createdAt'),
    updatedAt: timestamp('updatedAt')
});