import { MigrationInterface, QueryRunner } from "typeorm";

export class AmharicCreatedAt1754405069803 implements MigrationInterface {
	name = "AmharicCreatedAt1754405069803";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "submittedDate"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "dispatchedDate"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "amharicSubmittedDate"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "amharicDispatchedDate"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "amharicCreatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_box" ADD "amharic_created_at" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" ADD "amharic_created_at" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "submitted_date" TIMESTAMP WITH TIME ZONE`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "amharic_submitted_date" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "dispatched_date" TIMESTAMP WITH TIME ZONE`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "amharic_dispatched_date" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "amharic_created_at" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "sharepoint_id" integer`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "sharepoint_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "amharic_created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "amharic_dispatched_date"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "dispatched_date"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "amharic_submitted_date"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "submitted_date"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" DROP COLUMN "amharic_created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_box" DROP COLUMN "amharic_created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "amharicCreatedAt" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "amharicDispatchedDate" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "amharicSubmittedDate" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "dispatchedDate" TIMESTAMP WITH TIME ZONE`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "submittedDate" TIMESTAMP WITH TIME ZONE`,
		);
	}
}
