CREATE TABLE `awards` (
	`date` text NOT NULL,
	`slug` text PRIMARY KEY,
	`state` text DEFAULT 'draft' NOT NULL,
	`text` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `notes` (
	`body` text DEFAULT '' NOT NULL,
	`published_at` integer,
	`slug` text PRIMARY KEY,
	`state` text DEFAULT 'draft' NOT NULL,
	`summary` text DEFAULT '' NOT NULL,
	`tags` text DEFAULT '[]' NOT NULL,
	`title` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `positions` (
	`end` text,
	`kind` text NOT NULL,
	`links` text DEFAULT '{}' NOT NULL,
	`logo` text,
	`slug` text PRIMARY KEY,
	`start` text NOT NULL,
	`state` text DEFAULT 'draft' NOT NULL,
	`text` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `posts` (
	`body` text DEFAULT '' NOT NULL,
	`published_at` integer,
	`slug` text PRIMARY KEY,
	`state` text DEFAULT 'draft' NOT NULL,
	`summary` text DEFAULT '' NOT NULL,
	`tags` text DEFAULT '[]' NOT NULL,
	`title` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `projects` (
	`awards` text DEFAULT '[]' NOT NULL,
	`body` text DEFAULT '{}' NOT NULL,
	`category` text NOT NULL,
	`cover` text,
	`end` text,
	`links` text DEFAULT '{}' NOT NULL,
	`slug` text PRIMARY KEY,
	`stack` text DEFAULT '[]' NOT NULL,
	`start` text NOT NULL,
	`state` text DEFAULT 'draft' NOT NULL,
	`status` text NOT NULL,
	`text` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `research` (
	`end` text,
	`kind` text NOT NULL,
	`links` text DEFAULT '{}' NOT NULL,
	`slug` text PRIMARY KEY,
	`start` text NOT NULL,
	`state` text DEFAULT 'draft' NOT NULL,
	`text` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `revisions` (
	`body` text NOT NULL,
	`created_at` integer NOT NULL,
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`slug` text NOT NULL,
	`table` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `notes_published_at` ON `notes` (`published_at`);--> statement-breakpoint
CREATE INDEX `posts_published_at` ON `posts` (`published_at`);--> statement-breakpoint
CREATE INDEX `revisions_entry` ON `revisions` (`table`,`slug`);