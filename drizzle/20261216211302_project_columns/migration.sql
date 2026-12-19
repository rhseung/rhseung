CREATE TABLE `__new_projects` (
	`awards` text DEFAULT '[]' NOT NULL,
	`body` text DEFAULT '{}' NOT NULL,
	`category` text NOT NULL,
	`cover` text,
	`end` text,
	`links` text DEFAULT '{}' NOT NULL,
	`progress` text NOT NULL,
	`slug` text PRIMARY KEY,
	`start` text NOT NULL,
	`summary` text NOT NULL,
	`title` text NOT NULL,
	`wip` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);--> statement-breakpoint
INSERT INTO `__new_projects` (`awards`, `body`, `category`, `cover`, `end`, `links`, `progress`, `slug`, `start`, `summary`, `title`, `wip`, `created_at`, `updated_at`)
SELECT `awards`, `body`, `category`, `cover`, `end`, `links`,
	CASE `status` WHEN 'active' THEN 'in-progress' ELSE 'done' END,
	`slug`, `start`,
	json_object('en', json_extract(`text`, '$.en.summary'), 'ko', json_extract(`text`, '$.ko.summary')),
	json_object('en', json_extract(`text`, '$.en.title'), 'ko', json_extract(`text`, '$.ko.title')),
	`wip`, `created_at`, `updated_at`
FROM `projects`;--> statement-breakpoint
DROP TABLE `projects`;--> statement-breakpoint
ALTER TABLE `__new_projects` RENAME TO `projects`;
