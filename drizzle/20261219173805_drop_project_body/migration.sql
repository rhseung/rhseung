ALTER TABLE `projects` DROP COLUMN `body`;--> statement-breakpoint
DELETE FROM `revisions` WHERE `table` = 'projects';
