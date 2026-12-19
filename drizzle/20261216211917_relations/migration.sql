CREATE TABLE `relations` (
	`from_slug` text NOT NULL,
	`from_table` text NOT NULL,
	`to_slug` text NOT NULL,
	`to_table` text NOT NULL,
	CONSTRAINT `relations_pk` PRIMARY KEY(`from_table`, `from_slug`, `to_table`, `to_slug`)
);--> statement-breakpoint
INSERT INTO `relations` (`from_slug`, `from_table`, `to_slug`, `to_table`)
SELECT `projects`.`slug`, 'projects', `award`.`value`, 'awards'
FROM `projects`, json_each(`projects`.`awards`) AS `award`;--> statement-breakpoint
ALTER TABLE `projects` DROP COLUMN `awards`;
