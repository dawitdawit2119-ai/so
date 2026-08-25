import { MigrationInterface, QueryRunner } from "typeorm";

export class ReferenceNumber1768987932489 implements MigrationInterface {
	name = "ReferenceNumber1768987932489";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_sequences" ADD "record_prefix_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" ADD "position_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" ADD "is_for_reference_number" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "record_prefix_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_sequences" ADD CONSTRAINT "FK_ac8a658b6dbf4021fea6368258e" FOREIGN KEY ("record_prefix_id") REFERENCES "record"."record_prefixes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" ADD CONSTRAINT "FK_81959b7854ff09c683b2819a3e4" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD CONSTRAINT "FK_9d6c34095ddeeea5723a634c5eb" FOREIGN KEY ("record_prefix_id") REFERENCES "record"."record_prefixes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP CONSTRAINT "FK_9d6c34095ddeeea5723a634c5eb"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" DROP CONSTRAINT "FK_81959b7854ff09c683b2819a3e4"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_sequences" DROP CONSTRAINT "FK_ac8a658b6dbf4021fea6368258e"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "record_prefix_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" DROP COLUMN "is_for_reference_number"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" DROP COLUMN "position_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_sequences" DROP COLUMN "record_prefix_id"`,
		);
	}
}
