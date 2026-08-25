import { MigrationInterface, QueryRunner } from "typeorm";

export class Researcher1756450584395 implements MigrationInterface {
	name = "Researcher1756450584395";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "booking"."researcher_booking_payments" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "researcher_booking_id" uuid, "total_amount" numeric NOT NULL DEFAULT '0', "paid_at" TIMESTAMP, "crv_number" text, "invoice_number" text, "payment_status" character varying NOT NULL DEFAULT 'Not Paid', CONSTRAINT "UQ_dbeefc3e102fad46ca1d450176c" UNIQUE ("crv_number"), CONSTRAINT "UQ_7f2678a6515e907fa7068a0a01a" UNIQUE ("invoice_number"), CONSTRAINT "PK_dd355bd6eea6a26de5fdab0fac5" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."researcher_booking_asset_payments" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "researcher_booking_payment_id" uuid, "researcher_booking_asset_id" uuid, "heritage_asset_pricing_id" uuid, "amount" numeric NOT NULL DEFAULT '0', CONSTRAINT "PK_d88db5ae68c0d3b8ec14bb34e81" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."researcher_booking_assets" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "researcher_booking_id" uuid, "heritage_asset_id" uuid, CONSTRAINT "PK_06c1cdcc0162c451e704df6fd77" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."researcher_bookings" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "researcher_id" uuid, "bookingDate" TIMESTAMP NOT NULL, "purpose" text, "status" character varying NOT NULL DEFAULT 'Requested', CONSTRAINT "PK_05579304c704ae0adb093a00d9f" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."researchers" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "full_name" text NOT NULL, "email" text, "phone" text, "institution" text, "field_of_study" text, CONSTRAINT "UQ_6420eaf0897733fd6480dfdcec5" UNIQUE ("email"), CONSTRAINT "PK_7d8f21965244b6a051c4fef4a8d" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_payments" ADD "payment_status" character varying NOT NULL DEFAULT 'Not Paid'`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."researcher_booking_payments" ADD CONSTRAINT "FK_96f197bb8ebe09eb716a8856125" FOREIGN KEY ("researcher_booking_id") REFERENCES "booking"."researcher_bookings"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."researcher_booking_asset_payments" ADD CONSTRAINT "FK_433a1bc64ecf1ebd6696fc5e1dd" FOREIGN KEY ("researcher_booking_payment_id") REFERENCES "booking"."researcher_booking_payments"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."researcher_booking_asset_payments" ADD CONSTRAINT "FK_18ef0a95d5eac4603a8ddb1a447" FOREIGN KEY ("researcher_booking_asset_id") REFERENCES "booking"."researcher_booking_assets"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."researcher_booking_asset_payments" ADD CONSTRAINT "FK_73e63c146a3450949aba8d5e5cc" FOREIGN KEY ("heritage_asset_pricing_id") REFERENCES "booking"."heritage_asset_pricings"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."researcher_booking_assets" ADD CONSTRAINT "FK_a45c81742ba0f5a3528ed87f90a" FOREIGN KEY ("researcher_booking_id") REFERENCES "booking"."researcher_bookings"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."researcher_booking_assets" ADD CONSTRAINT "FK_5762d5b2c5b8431c6f478d2b428" FOREIGN KEY ("heritage_asset_id") REFERENCES "booking"."heritage_assets"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."researcher_bookings" ADD CONSTRAINT "FK_28717bbb211621c1e7d1040fb32" FOREIGN KEY ("researcher_id") REFERENCES "booking"."researchers"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "booking"."researcher_bookings" DROP CONSTRAINT "FK_28717bbb211621c1e7d1040fb32"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."researcher_booking_assets" DROP CONSTRAINT "FK_5762d5b2c5b8431c6f478d2b428"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."researcher_booking_assets" DROP CONSTRAINT "FK_a45c81742ba0f5a3528ed87f90a"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."researcher_booking_asset_payments" DROP CONSTRAINT "FK_73e63c146a3450949aba8d5e5cc"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."researcher_booking_asset_payments" DROP CONSTRAINT "FK_18ef0a95d5eac4603a8ddb1a447"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."researcher_booking_asset_payments" DROP CONSTRAINT "FK_433a1bc64ecf1ebd6696fc5e1dd"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."researcher_booking_payments" DROP CONSTRAINT "FK_96f197bb8ebe09eb716a8856125"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."ticket_booking_payments" DROP COLUMN "payment_status"`,
		);
		await queryRunner.query(`DROP TABLE "booking"."researchers"`);
		await queryRunner.query(`DROP TABLE "booking"."researcher_bookings"`);
		await queryRunner.query(`DROP TABLE "booking"."researcher_booking_assets"`);
		await queryRunner.query(
			`DROP TABLE "booking"."researcher_booking_asset_payments"`,
		);
		await queryRunner.query(
			`DROP TABLE "booking"."researcher_booking_payments"`,
		);
	}
}
