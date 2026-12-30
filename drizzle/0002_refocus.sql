-- Refocus (2026-11-24): weekly plan, budget and PIHPS removed; day log, toddler rules, kitchen memory.
-- Hand-edited: the shopping list keeps only the latest plan's items and is copied before meal_plan is dropped
-- (migrations run in a transaction, so PRAGMA foreign_keys=OFF has no effect and the drop would cascade).
CREATE TABLE `meal_log` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`date` text NOT NULL,
	`eater_group` text NOT NULL,
	`slot` text NOT NULL,
	`status` text NOT NULL,
	`recipe_id` integer,
	`label` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`recipe_id`) REFERENCES `recipe`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `meal_log_slot_idx` ON `meal_log` (`date`,`eater_group`,`slot`);--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_shopping_list_item` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`ingredient_id` integer,
	`store_id` integer,
	`package_id` integer,
	`package_label` text,
	`pack_count` integer DEFAULT 1 NOT NULL,
	`pack_size` real,
	`price` integer DEFAULT 0 NOT NULL,
	`from_other_store` integer DEFAULT false NOT NULL,
	`manual_name` text,
	`checked` integer DEFAULT false NOT NULL,
	`checked_at` integer,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`ingredient_id`) REFERENCES `ingredient`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`store_id`) REFERENCES `store`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`package_id`) REFERENCES `ingredient_package`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
INSERT INTO `__new_shopping_list_item`("id", "ingredient_id", "store_id", "package_id", "package_label", "pack_count", "pack_size", "price", "from_other_store", "manual_name", "checked", "checked_at") SELECT "id", "ingredient_id", "store_id", "package_id", "package_label", "pack_count", "pack_size", "price", "from_other_store", "manual_name", "checked", "checked_at" FROM `shopping_list_item` WHERE "plan_id" = (SELECT "id" FROM `meal_plan` ORDER BY "start_date" DESC LIMIT 1);--> statement-breakpoint
DROP TABLE `shopping_list_item`;--> statement-breakpoint
ALTER TABLE `__new_shopping_list_item` RENAME TO `shopping_list_item`;--> statement-breakpoint
DROP TABLE `meal_plan_entry`;--> statement-breakpoint
DROP TABLE `meal_plan`;--> statement-breakpoint
DROP TABLE `price_update`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE TABLE `__new_cook_log` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`recipe_id` integer NOT NULL,
	`rating` integer,
	`note` text,
	`cooked_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`recipe_id`) REFERENCES `recipe`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_cook_log`("id", "recipe_id", "rating", "note", "cooked_at") SELECT "id", "recipe_id", "rating", "note", "cooked_at" FROM `cook_log`;--> statement-breakpoint
DROP TABLE `cook_log`;--> statement-breakpoint
ALTER TABLE `__new_cook_log` RENAME TO `cook_log`;--> statement-breakpoint
CREATE INDEX `cook_log_recipe_idx` ON `cook_log` (`recipe_id`);--> statement-breakpoint
ALTER TABLE `household` ADD `group_names` text DEFAULT '{"kecil":"Si kecil","dewasa":"Kami berdua"}' NOT NULL;--> statement-breakpoint
ALTER TABLE `household` ADD `meal_times` text DEFAULT '{"sarapan":"07:00","camilan_pagi":"10:00","siang":"12:00","camilan_sore":"15:30","malam":"18:30"}' NOT NULL;--> statement-breakpoint
ALTER TABLE `household` ADD `toddler_rules` text DEFAULT '{"noMsg":true,"noChili":true,"saltSugar":"sedikit","seasoningNote":null}' NOT NULL;--> statement-breakpoint
ALTER TABLE `household` ADD `seed_version` integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `household` DROP COLUMN `meal_types`;--> statement-breakpoint
ALTER TABLE `household` DROP COLUMN `cook_days`;--> statement-breakpoint
ALTER TABLE `household` DROP COLUMN `menu_style`;--> statement-breakpoint
ALTER TABLE `household` DROP COLUMN `menu_style_weekend`;--> statement-breakpoint
ALTER TABLE `household` DROP COLUMN `styles`;--> statement-breakpoint
ALTER TABLE `household` DROP COLUMN `calorie_target`;--> statement-breakpoint
ALTER TABLE `household` DROP COLUMN `weekly_budget`;--> statement-breakpoint
ALTER TABLE `ingredient` ADD `msg` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `ingredient` ADD `salty` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `pantry_item` ADD `last_confirmed_at` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
UPDATE `pantry_item` SET `last_confirmed_at` = `updated_at`;--> statement-breakpoint
ALTER TABLE `recipe` ADD `toddler_split_step` integer;--> statement-breakpoint
UPDATE `household` SET `onboarding_step` = 0 WHERE `onboarding_done` = 0;
