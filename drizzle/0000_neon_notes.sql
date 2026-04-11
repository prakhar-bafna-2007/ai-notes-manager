CREATE TABLE "notes" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"summary" text NOT NULL,
	"bullets_json" text NOT NULL,
	"actions_json" text NOT NULL,
	"themes_json" text NOT NULL,
	"highlight" text,
	"transcript" text NOT NULL,
	"created_at" timestamp with time zone NOT NULL
);
