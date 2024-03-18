import { timestamp, mysqlTable, varchar, text, int } from "drizzle-orm/mysql-core";

export const Pages = mysqlTable("pages", {
    uuid: varchar('uuid', { length: 48 }).primaryKey(),    
    storyUuid: varchar('storyUuid', {length: 48}),
    pageNum: int('pageNum'),
    imgUrl: varchar('imgUrl', {length: 255}),
    imagePrompt: text('imagePrompt'),
    pageText: text('pageText'),
    title: text('title'),
    createdAt: timestamp('createdAt'),
    updatedAt: timestamp('updatedAt')
});