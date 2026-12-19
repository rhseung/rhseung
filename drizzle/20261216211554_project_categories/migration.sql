CREATE TABLE `project_categories` (
	`label` text NOT NULL,
	`order` integer DEFAULT 0 NOT NULL,
	`slug` text PRIMARY KEY,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);--> statement-breakpoint
INSERT INTO `project_categories` (`label`, `order`, `slug`, `created_at`, `updated_at`) VALUES
	('{"en":"Services","ko":"서비스"}', 1, 'service', CAST(unixepoch('subsec') * 1000 AS integer), CAST(unixepoch('subsec') * 1000 AS integer)),
	('{"en":"Graphics and robots","ko":"그래픽스와 로봇"}', 2, 'graphics', CAST(unixepoch('subsec') * 1000 AS integer), CAST(unixepoch('subsec') * 1000 AS integer)),
	('{"en":"Libraries and tools","ko":"라이브러리와 도구"}', 3, 'library', CAST(unixepoch('subsec') * 1000 AS integer), CAST(unixepoch('subsec') * 1000 AS integer)),
	('{"en":"Experiments","ko":"실험"}', 4, 'lab', CAST(unixepoch('subsec') * 1000 AS integer), CAST(unixepoch('subsec') * 1000 AS integer));--> statement-breakpoint
CREATE TABLE `__new_projects` (
	`awards` text DEFAULT '[]' NOT NULL,
	`body` text DEFAULT '{}' NOT NULL,
	`category` text NOT NULL,
	`cover` text,
	`end` text,
	`links` text DEFAULT '{}' NOT NULL,
	`pinned` integer DEFAULT false NOT NULL,
	`progress` text NOT NULL,
	`slug` text PRIMARY KEY,
	`start` text NOT NULL,
	`summary` text NOT NULL,
	`title` text NOT NULL,
	`wip` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT `fk_projects_category_project_categories_slug_fk` FOREIGN KEY (`category`) REFERENCES `project_categories`(`slug`)
);--> statement-breakpoint
INSERT INTO `__new_projects` (`awards`, `body`, `category`, `cover`, `end`, `links`, `pinned`, `progress`, `slug`, `start`, `summary`, `title`, `wip`, `created_at`, `updated_at`)
SELECT `awards`, `body`, `category`, `cover`, `end`, `links`, `pinned`, `progress`, `slug`, `start`, `summary`, `title`, `wip`, `created_at`, `updated_at` FROM `projects`;--> statement-breakpoint
DROP TABLE `projects`;--> statement-breakpoint
ALTER TABLE `__new_projects` RENAME TO `projects`;
