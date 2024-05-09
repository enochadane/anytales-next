CREATE TABLE `pages` (
	`uuid` varchar(48) NOT NULL,
	`storyUuid` varchar(48),
	`page_num` int,
	`img_url` varchar(255),
	`prompt` text,
	`page_text` text,
	`title` text,
	`createdAt` timestamp,
	`updatedAt` timestamp,
	CONSTRAINT `pages_uuid` PRIMARY KEY(`uuid`)
);
--> statement-breakpoint
CREATE TABLE `stories` (
	`uuid` varchar(48) NOT NULL,
	`childname` varchar(255),
	`gender` varchar(255),
	`age` double,
	`parentgoal` text,
	`prompt` text,
	`email` varchar(255),
	`style` varchar(255),
	`createdAt` timestamp,
	`updatedAt` timestamp,
	CONSTRAINT `stories_uuid` PRIMARY KEY(`uuid`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`uuid` varchar(48) NOT NULL,
	`email` varchar(255),
	`phone` varchar(255),
	`firstName` varchar(255),
	`lastName` varchar(255),
	`extraDetails` json,
	`createdAt` timestamp,
	`updatedAt` timestamp,
	CONSTRAINT `users_uuid` PRIMARY KEY(`uuid`)
);
