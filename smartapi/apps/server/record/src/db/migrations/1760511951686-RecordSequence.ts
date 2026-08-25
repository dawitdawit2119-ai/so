import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordSequence1760511951686 implements MigrationInterface {
	name = "RecordSequence1760511951686";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_sequences" DROP CONSTRAINT "UQ_d7ea7b6638de195258c988f7c04"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "initiated_as" character varying NOT NULL DEFAULT 'position'`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "initiator_position_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_sequences" ADD "record_sequence_type" character varying NOT NULL DEFAULT 'internal'`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_sequences" ADD CONSTRAINT "UQ_06b3d944e097f596b99bce27026" UNIQUE ("year", "unit_id", "record_sequence_type")`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD CONSTRAINT "FK_ad386936f9847bdd6bb1e946721" FOREIGN KEY ("initiator_position_id") REFERENCES "iam"."positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP CONSTRAINT "FK_ad386936f9847bdd6bb1e946721"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_sequences" DROP CONSTRAINT "UQ_06b3d944e097f596b99bce27026"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_sequences" DROP COLUMN "record_sequence_type"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "initiator_position_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "initiated_as"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_sequences" ADD CONSTRAINT "UQ_d7ea7b6638de195258c988f7c04" UNIQUE ("year", "unit_id")`,
		);
	}
}
