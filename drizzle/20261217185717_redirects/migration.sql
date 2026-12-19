CREATE TABLE `redirects` (
	`from` text NOT NULL,
	`table` text NOT NULL,
	`to` text NOT NULL,
	CONSTRAINT `redirects_pk` PRIMARY KEY(`table`, `from`)
);
