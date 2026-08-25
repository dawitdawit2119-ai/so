import { MigrationInterface, QueryRunner } from "typeorm";

export class NonSmartCC1754294857454 implements MigrationInterface {
	name = "NonSmartCC1754294857454";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" ADD "amharic_signed_at" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" ADD "amharic_completed_at" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" ADD "amharic_dispatched_at" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "amharicSubmittedDate" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "amharicDispatchedDate" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "amharicCreatedAt" text`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "amharicCreatedAt"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "amharicDispatchedDate"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "amharicSubmittedDate"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" DROP COLUMN "amharic_dispatched_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" DROP COLUMN "amharic_completed_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" DROP COLUMN "amharic_signed_at"`,
		);
	}
}
