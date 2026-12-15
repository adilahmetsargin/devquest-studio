CREATE TABLE sessions (token TEXT PRIMARY KEY NOT NULL, expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE attempts (bucket TEXT PRIMARY KEY NOT NULL, hits INTEGER NOT NULL);
