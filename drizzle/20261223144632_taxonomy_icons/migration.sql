ALTER TABLE `link_kinds` ADD `hue` text;--> statement-breakpoint
ALTER TABLE `project_categories` ADD `hue` text;--> statement-breakpoint
ALTER TABLE `project_categories` ADD `icon` text DEFAULT 'keyline-icons:shapes' NOT NULL;--> statement-breakpoint
UPDATE `project_categories` SET `icon` = 'keyline-icons:app-window', `hue` = 'violet' WHERE `slug` = 'service';--> statement-breakpoint
UPDATE `project_categories` SET `icon` = 'keyline-icons:bot', `hue` = 'pink' WHERE `slug` = 'graphics';--> statement-breakpoint
UPDATE `project_categories` SET `icon` = 'keyline-icons:package', `hue` = 'orange' WHERE `slug` = 'library';--> statement-breakpoint
UPDATE `project_categories` SET `icon` = 'keyline-icons:test-tube', `hue` = 'teal' WHERE `slug` = 'lab';
