import { MigrationInterface, QueryRunner } from "typeorm";

export class TicketAvailabilityCheckConstraint1757756321499
	implements MigrationInterface
{
	name = "TicketAvailabilityCheckConstraint1757756321499";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "booking"."researcher_booking_payment_attachments" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "fileInfo" jsonb NOT NULL, "uploadedSuccessfully" boolean NOT NULL DEFAULT false, "isCurrent" boolean NOT NULL DEFAULT false, "name" jsonb NOT NULL, "researcher_booking_payment_id" uuid, CONSTRAINT "PK_9f4f29a8381e1ed55ee59eb3669" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_bookings" ADD "access_number" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_bookings" ADD CONSTRAINT "UQ_ffa8646cfd463bdecbb53ec83ef" UNIQUE ("access_number")`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."heritage_asset_pricings" DROP CONSTRAINT "FK_971febedaff9451e8fdd357eac9"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."heritage_asset_pricings" ADD CONSTRAINT "UQ_971febedaff9451e8fdd357eac9" UNIQUE ("heritage_asset_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."heritage_asset_pricings" ALTER COLUMN "price_type" SET DEFAULT 'Research'`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_availabilities" ADD CONSTRAINT "CHK_f16d2d6a2fb91d4c96f9d7b15c" CHECK ("start_time" < "end_time")`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."researcher_booking_payment_attachments" ADD CONSTRAINT "FK_50ec77bcab336fb9ee15a4584e5" FOREIGN KEY ("researcher_booking_payment_id") REFERENCES "booking"."researcher_booking_payments"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."heritage_asset_pricings" ADD CONSTRAINT "FK_971febedaff9451e8fdd357eac9" FOREIGN KEY ("heritage_asset_id") REFERENCES "booking"."heritage_assets"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "booking"."heritage_asset_pricings" DROP CONSTRAINT "FK_971febedaff9451e8fdd357eac9"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."researcher_booking_payment_attachments" DROP CONSTRAINT "FK_50ec77bcab336fb9ee15a4584e5"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_availabilities" DROP CONSTRAINT "CHK_f16d2d6a2fb91d4c96f9d7b15c"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."heritage_asset_pricings" ALTER COLUMN "price_type" SET DEFAULT 'Tesearch'`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."heritage_asset_pricings" DROP CONSTRAINT "UQ_971febedaff9451e8fdd357eac9"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."heritage_asset_pricings" ADD CONSTRAINT "FK_971febedaff9451e8fdd357eac9" FOREIGN KEY ("heritage_asset_id") REFERENCES "booking"."heritage_assets"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_bookings" DROP CONSTRAINT "UQ_ffa8646cfd463bdecbb53ec83ef"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_bookings" DROP COLUMN "access_number"`,
		);
		await queryRunner.query(
			`DROP TABLE "booking"."researcher_booking_payment_attachments"`,
		);
	}
}
