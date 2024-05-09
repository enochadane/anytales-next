ALTER TABLE `pages` RENAME COLUMN `page_num` TO `pageNum`;--> statement-breakpoint
ALTER TABLE `pages` RENAME COLUMN `img_url` TO `imgUrl`;--> statement-breakpoint
ALTER TABLE `pages` RENAME COLUMN `prompt` TO `imagePrompt`;--> statement-breakpoint
ALTER TABLE `pages` RENAME COLUMN `page_text` TO `pageText`;--> statement-breakpoint
ALTER TABLE `stories` RENAME COLUMN `childname` TO `childName`;--> statement-breakpoint
ALTER TABLE `stories` RENAME COLUMN `parentgoal` TO `parentGoal`;