CREATE TABLE `users` (
	`uuid` varchar(48) NOT NULL DEFAULT ('UUID()'),
	`email` varchar(255),
	`phone` varchar(255),
	`firstName` varchar(255),
	`lastName` varchar(255),
	`extraDetails` json,
	`createdAt` timestamp,
	`updatedAt` timestamp,
	CONSTRAINT `users_uuid` PRIMARY KEY(`uuid`)
);
