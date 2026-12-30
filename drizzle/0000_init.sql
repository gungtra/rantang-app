CREATE TABLE `cook_log` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`recipe_id` integer NOT NULL,
	`rating` integer NOT NULL,
	`note` text,
	`cooked_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`recipe_id`) REFERENCES `recipe`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `cook_log_recipe_idx` ON `cook_log` (`recipe_id`);--> statement-breakpoint
CREATE TABLE `household` (
	`id` integer PRIMARY KEY NOT NULL,
	`adults` integer DEFAULT 2 NOT NULL,
	`children` integer DEFAULT 0 NOT NULL,
	`toddler_ages` text DEFAULT '[]' NOT NULL,
	`meal_types` text DEFAULT '["siang","malam"]' NOT NULL,
	`cook_days` text DEFAULT '[0,1,2,3,4,5,6]' NOT NULL,
	`equipment` text DEFAULT '["kompor","rice_cooker","wajan"]' NOT NULL,
	`diet` text DEFAULT 'bebas' NOT NULL,
	`menu_style` text DEFAULT 'lauk_sayur' NOT NULL,
	`menu_style_weekend` text,
	`styles` text DEFAULT '[]' NOT NULL,
	`calorie_target` text,
	`allergens` text DEFAULT '[]' NOT NULL,
	`dislikes` text DEFAULT '[]' NOT NULL,
	`dislike_terms` text DEFAULT '[]' NOT NULL,
	`weekly_budget` integer DEFAULT 500000 NOT NULL,
	`onboarding_done` integer DEFAULT false NOT NULL,
	`onboarding_step` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `ingredient` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`category` text NOT NULL,
	`base_unit` text NOT NULL,
	`alt_unit` text,
	`alt_unit_size` real,
	`allergens` text DEFAULT '[]' NOT NULL,
	`animal` text,
	`sugary` integer DEFAULT false NOT NULL,
	`spicy` integer DEFAULT false NOT NULL,
	`staple` integer DEFAULT false NOT NULL,
	`perishable` integer DEFAULT false NOT NULL,
	`choking_hazard` text,
	`icon` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ingredient_slug_unique` ON `ingredient` (`slug`);--> statement-breakpoint
CREATE TABLE `ingredient_package` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`ingredient_id` integer NOT NULL,
	`store_id` integer NOT NULL,
	`label` text NOT NULL,
	`size` real NOT NULL,
	`price` integer NOT NULL,
	`is_estimate` integer DEFAULT true NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`ingredient_id`) REFERENCES `ingredient`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`store_id`) REFERENCES `store`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `package_ingredient_idx` ON `ingredient_package` (`ingredient_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `package_unique_idx` ON `ingredient_package` (`ingredient_id`,`store_id`,`label`);--> statement-breakpoint
CREATE TABLE `meal_plan` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`start_date` text NOT NULL,
	`seed` integer NOT NULL,
	`budget` integer NOT NULL,
	`total_cost` integer DEFAULT 0 NOT NULL,
	`within_budget` integer DEFAULT true NOT NULL,
	`servings_per_meal` real NOT NULL,
	`messages` text DEFAULT '[]' NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `meal_plan_start_date_unique` ON `meal_plan` (`start_date`);--> statement-breakpoint
CREATE TABLE `meal_plan_entry` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`plan_id` integer NOT NULL,
	`day_index` integer NOT NULL,
	`date` text NOT NULL,
	`meal_type` text NOT NULL,
	`course` text DEFAULT 'utama' NOT NULL,
	`recipe_id` integer NOT NULL,
	`servings` real NOT NULL,
	`locked` integer DEFAULT false NOT NULL,
	`leftover_of_entry_id` integer,
	`swap_count` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`plan_id`) REFERENCES `meal_plan`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`recipe_id`) REFERENCES `recipe`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `entry_plan_idx` ON `meal_plan_entry` (`plan_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `entry_slot_idx` ON `meal_plan_entry` (`plan_id`,`day_index`,`meal_type`,`course`);--> statement-breakpoint
CREATE TABLE `pantry_item` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`ingredient_id` integer NOT NULL,
	`quantity` real,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`ingredient_id`) REFERENCES `ingredient`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `pantry_item_ingredient_id_unique` ON `pantry_item` (`ingredient_id`);--> statement-breakpoint
CREATE TABLE `recipe` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`prep_minutes` integer DEFAULT 10 NOT NULL,
	`cook_minutes` integer DEFAULT 20 NOT NULL,
	`equipment` text DEFAULT '["kompor"]' NOT NULL,
	`styles` text DEFAULT '[]' NOT NULL,
	`meal_types` text DEFAULT '["siang","malam"]' NOT NULL,
	`calories` integer DEFAULT 0 NOT NULL,
	`protein` real DEFAULT 0 NOT NULL,
	`carbs` real DEFAULT 0 NOT NULL,
	`fat` real DEFAULT 0 NOT NULL,
	`base_servings` integer DEFAULT 4 NOT NULL,
	`role` text DEFAULT 'lauk' NOT NULL,
	`toddler` text DEFAULT 'sesuaikan' NOT NULL,
	`toddler_notes` text DEFAULT '[]' NOT NULL,
	`steps` text DEFAULT '[]' NOT NULL,
	`main_protein` text DEFAULT 'campur' NOT NULL,
	`cook_method` text DEFAULT 'tumis' NOT NULL,
	`leftover_friendly` integer DEFAULT false NOT NULL,
	`served_with_rice` integer DEFAULT true NOT NULL,
	`illustration` text,
	`is_favorite` integer DEFAULT false NOT NULL,
	`is_custom` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `recipe_slug_unique` ON `recipe` (`slug`);--> statement-breakpoint
CREATE TABLE `recipe_ingredient` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`recipe_id` integer NOT NULL,
	`ingredient_id` integer NOT NULL,
	`quantity` real NOT NULL,
	`unit` text,
	`note` text,
	`optional` integer DEFAULT false NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`recipe_id`) REFERENCES `recipe`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`ingredient_id`) REFERENCES `ingredient`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE INDEX `recipe_ingredient_recipe_idx` ON `recipe_ingredient` (`recipe_id`);--> statement-breakpoint
CREATE TABLE `shopping_list_item` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`plan_id` integer NOT NULL,
	`ingredient_id` integer,
	`store_id` integer,
	`package_id` integer,
	`package_label` text,
	`pack_count` integer DEFAULT 1 NOT NULL,
	`pack_size` real,
	`needed_qty` real,
	`pantry_qty` real,
	`price` integer DEFAULT 0 NOT NULL,
	`from_other_store` integer DEFAULT false NOT NULL,
	`manual_name` text,
	`checked` integer DEFAULT false NOT NULL,
	`checked_at` integer,
	FOREIGN KEY (`plan_id`) REFERENCES `meal_plan`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`ingredient_id`) REFERENCES `ingredient`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`store_id`) REFERENCES `store`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`package_id`) REFERENCES `ingredient_package`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `shopping_plan_idx` ON `shopping_list_item` (`plan_id`);--> statement-breakpoint
CREATE TABLE `store` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`kind` text DEFAULT 'lainnya' NOT NULL,
	`is_active` integer DEFAULT false NOT NULL,
	`is_custom` integer DEFAULT false NOT NULL,
	`sort_order` integer DEFAULT 100 NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `store_slug_unique` ON `store` (`slug`);