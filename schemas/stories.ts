import { timestamp, mysqlTable, varchar, text, int, boolean, double } from "drizzle-orm/mysql-core";

export const Stories = mysqlTable("stories", {
    uuid: varchar('uuid', { length: 48 }).primaryKey(),    
    childName: varchar('childName', {length: 255}),
    gender: varchar('gender', {length: 255}),
    age: double('age'),
    parentGoal: text('parentGoal'),
    prompt: text('prompt'),
    email: varchar('email', {length: 255}),
    style: varchar('style', {length: 255}),
    audioStyle: varchar('audioStyle', {length: 255}),
    title: varchar('title', {length: 255}),
    createdAt: timestamp('createdAt'),
    updatedAt: timestamp('updatedAt')
});