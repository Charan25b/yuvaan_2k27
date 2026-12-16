CREATE TABLE `inventory` (
	`player` text NOT NULL,
	`reward` text NOT NULL,
	`spent` integer NOT NULL,
	`time` integer NOT NULL,
	PRIMARY KEY(`player`, `reward`),
	FOREIGN KEY (`player`) REFERENCES `players`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `players` (
	`id` text PRIMARY KEY NOT NULL,
	`handle` text NOT NULL,
	`name` text NOT NULL,
	`college` text NOT NULL,
	`phone` text NOT NULL,
	`team` integer NOT NULL,
	`joined` integer NOT NULL,
	`level` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `players_handle_unique` ON `players` (`handle`);--> statement-breakpoint
CREATE TABLE `runs` (
	`id` text PRIMARY KEY NOT NULL,
	`player` text NOT NULL,
	`game` integer NOT NULL,
	`credited` integer NOT NULL,
	`seed` integer NOT NULL,
	`cap` integer NOT NULL,
	`started` integer NOT NULL,
	`ended` integer,
	`raw` integer,
	`points` integer DEFAULT 0 NOT NULL,
	`official` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`player`) REFERENCES `players`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `runs_by_player` ON `runs` (`player`,`ended`);