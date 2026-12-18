ALTER TABLE "vehicles" ADD COLUMN "power" integer;--> statement-breakpoint
ALTER TABLE "vehicles" ADD COLUMN "torque" real;--> statement-breakpoint
ALTER TABLE "vehicles" ADD COLUMN "layout" varchar(50);--> statement-breakpoint
UPDATE "vehicles" SET "power" = "engines"."power", "torque" = "engines"."torque", "layout" = "engines"."layout" FROM "engines" WHERE "engines"."id" = "vehicles"."engine_id";--> statement-breakpoint
ALTER TABLE "vehicles" ALTER COLUMN "power" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "vehicles" ALTER COLUMN "torque" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "vehicles" ALTER COLUMN "layout" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "engines" DROP COLUMN "power";--> statement-breakpoint
ALTER TABLE "engines" DROP COLUMN "torque";--> statement-breakpoint
ALTER TABLE "engines" DROP COLUMN "layout";
