ALTER TABLE `awards` ADD `wip` integer DEFAULT true NOT NULL;--> statement-breakpoint
UPDATE `awards` SET `wip` = `state` != 'published';--> statement-breakpoint
ALTER TABLE `awards` DROP COLUMN `state`;
--> statement-breakpoint
ALTER TABLE `notes` ADD `wip` integer DEFAULT true NOT NULL;--> statement-breakpoint
UPDATE `notes` SET `wip` = `state` != 'published';--> statement-breakpoint
ALTER TABLE `notes` DROP COLUMN `state`;
--> statement-breakpoint
ALTER TABLE `positions` ADD `wip` integer DEFAULT true NOT NULL;--> statement-breakpoint
UPDATE `positions` SET `wip` = `state` != 'published';--> statement-breakpoint
ALTER TABLE `positions` DROP COLUMN `state`;
--> statement-breakpoint
ALTER TABLE `posts` ADD `wip` integer DEFAULT true NOT NULL;--> statement-breakpoint
UPDATE `posts` SET `wip` = `state` != 'published';--> statement-breakpoint
ALTER TABLE `posts` DROP COLUMN `state`;
--> statement-breakpoint
ALTER TABLE `projects` ADD `wip` integer DEFAULT true NOT NULL;--> statement-breakpoint
UPDATE `projects` SET `wip` = `state` != 'published';--> statement-breakpoint
ALTER TABLE `projects` DROP COLUMN `state`;
--> statement-breakpoint
ALTER TABLE `research` ADD `wip` integer DEFAULT true NOT NULL;--> statement-breakpoint
UPDATE `research` SET `wip` = `state` != 'published';--> statement-breakpoint
ALTER TABLE `research` DROP COLUMN `state`;
