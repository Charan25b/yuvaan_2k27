CREATE TABLE `avatars` (
	`id` text PRIMARY KEY NOT NULL,
	`player` text NOT NULL,
	`photo` blob NOT NULL,
	FOREIGN KEY (`player`) REFERENCES `players`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `avatars_player_unique` ON `avatars` (`player`);