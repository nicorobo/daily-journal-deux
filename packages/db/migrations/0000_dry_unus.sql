CREATE TABLE `journal_entries` (
	`id` text PRIMARY KEY NOT NULL,
	`content` text NOT NULL,
	`entry_date` text NOT NULL,
	`sort_order` real NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`deleted_at` integer
);
