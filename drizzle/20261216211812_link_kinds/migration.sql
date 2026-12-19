CREATE TABLE `link_kinds` (
	`icon` text NOT NULL,
	`label` text NOT NULL,
	`slug` text PRIMARY KEY,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);--> statement-breakpoint
INSERT INTO `link_kinds` (`icon`, `label`, `slug`, `created_at`, `updated_at`) VALUES
	('simple-icons:github', '{"en":"GitHub","ko":"GitHub"}', 'repo', CAST(unixepoch('subsec') * 1000 AS integer), CAST(unixepoch('subsec') * 1000 AS integer)),
	('keyline-icons:arrow-up-right', '{"en":"Demo","ko":"데모"}', 'demo', CAST(unixepoch('subsec') * 1000 AS integer), CAST(unixepoch('subsec') * 1000 AS integer)),
	('keyline-icons:arrow-up-right', '{"en":"Package","ko":"패키지"}', 'package', CAST(unixepoch('subsec') * 1000 AS integer), CAST(unixepoch('subsec') * 1000 AS integer)),
	('keyline-icons:arrow-up-right', '{"en":"Site","ko":"사이트"}', 'site', CAST(unixepoch('subsec') * 1000 AS integer), CAST(unixepoch('subsec') * 1000 AS integer)),
	('keyline-icons:arrow-up-right', '{"en":"Paper","ko":"논문"}', 'paper', CAST(unixepoch('subsec') * 1000 AS integer), CAST(unixepoch('subsec') * 1000 AS integer));--> statement-breakpoint
CREATE TABLE `__new_positions` (
	`end` text,
	`kind` text NOT NULL,
	`links` text DEFAULT '[]' NOT NULL,
	`logo` text,
	`slug` text PRIMARY KEY,
	`start` text NOT NULL,
	`text` text NOT NULL,
	`wip` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);--> statement-breakpoint
INSERT INTO `__new_positions` (`end`, `kind`, `links`, `logo`, `slug`, `start`, `text`, `wip`, `created_at`, `updated_at`)
SELECT `end`, `kind`, (SELECT json_group_array(json_object('kind', `kind`, 'url', `url`)) FROM (SELECT `k`.`kind`, json_extract(`positions`.`links`, '$.' || `k`.`kind`) AS `url` FROM (SELECT 'repo' AS `kind`, 1 AS `o` UNION ALL SELECT 'demo' AS `kind`, 2 AS `o` UNION ALL SELECT 'package' AS `kind`, 3 AS `o` UNION ALL SELECT 'site' AS `kind`, 4 AS `o` UNION ALL SELECT 'paper' AS `kind`, 5 AS `o`) AS `k` WHERE `url` IS NOT NULL ORDER BY `k`.`o`)), `logo`, `slug`, `start`, `text`, `wip`, `created_at`, `updated_at`
FROM `positions`;--> statement-breakpoint
DROP TABLE `positions`;--> statement-breakpoint
ALTER TABLE `__new_positions` RENAME TO `positions`;--> statement-breakpoint
CREATE TABLE `__new_projects` (
	`awards` text DEFAULT '[]' NOT NULL,
	`body` text DEFAULT '{}' NOT NULL,
	`category` text NOT NULL,
	`cover` text,
	`end` text,
	`links` text DEFAULT '[]' NOT NULL,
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
SELECT `awards`, `body`, `category`, `cover`, `end`, (SELECT json_group_array(json_object('kind', `kind`, 'url', `url`)) FROM (SELECT `k`.`kind`, json_extract(`projects`.`links`, '$.' || `k`.`kind`) AS `url` FROM (SELECT 'repo' AS `kind`, 1 AS `o` UNION ALL SELECT 'demo' AS `kind`, 2 AS `o` UNION ALL SELECT 'package' AS `kind`, 3 AS `o` UNION ALL SELECT 'site' AS `kind`, 4 AS `o` UNION ALL SELECT 'paper' AS `kind`, 5 AS `o`) AS `k` WHERE `url` IS NOT NULL ORDER BY `k`.`o`)), `pinned`, `progress`, `slug`, `start`, `summary`, `title`, `wip`, `created_at`, `updated_at`
FROM `projects`;--> statement-breakpoint
DROP TABLE `projects`;--> statement-breakpoint
ALTER TABLE `__new_projects` RENAME TO `projects`;--> statement-breakpoint
CREATE TABLE `__new_research` (
	`end` text,
	`kind` text NOT NULL,
	`links` text DEFAULT '[]' NOT NULL,
	`slug` text PRIMARY KEY,
	`start` text NOT NULL,
	`text` text NOT NULL,
	`wip` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);--> statement-breakpoint
INSERT INTO `__new_research` (`end`, `kind`, `links`, `slug`, `start`, `text`, `wip`, `created_at`, `updated_at`)
SELECT `end`, `kind`, (SELECT json_group_array(json_object('kind', `kind`, 'url', `url`)) FROM (SELECT `k`.`kind`, json_extract(`research`.`links`, '$.' || `k`.`kind`) AS `url` FROM (SELECT 'repo' AS `kind`, 1 AS `o` UNION ALL SELECT 'demo' AS `kind`, 2 AS `o` UNION ALL SELECT 'package' AS `kind`, 3 AS `o` UNION ALL SELECT 'site' AS `kind`, 4 AS `o` UNION ALL SELECT 'paper' AS `kind`, 5 AS `o`) AS `k` WHERE `url` IS NOT NULL ORDER BY `k`.`o`)), `slug`, `start`, `text`, `wip`, `created_at`, `updated_at`
FROM `research`;--> statement-breakpoint
DROP TABLE `research`;--> statement-breakpoint
ALTER TABLE `__new_research` RENAME TO `research`;
