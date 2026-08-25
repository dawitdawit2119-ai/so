import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordReceivingIds1749896501863 implements MigrationInterface {
	name = "RecordReceivingIds1749896501863";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" DROP CONSTRAINT "FK_9d0b3b04373ada4db56b35d298f"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" DROP CONSTRAINT "FK_a1d0bfcc8e98dac39313d56cbc8"`,
		);
		await queryRunner.query(
			`CREATE TABLE "record"."record_receiver_units" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "record_id" uuid NOT NULL, "unit_id" uuid NOT NULL, CONSTRAINT "PK_37ca7c1bfd32211dd6c620e103f" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" DROP COLUMN "record_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" DROP COLUMN "unit_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_units" ADD CONSTRAINT "FK_b6e7bce3c39542d895a7c09a306" FOREIGN KEY ("record_id") REFERENCES "record"."records"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_units" ADD CONSTRAINT "FK_eec8250932214e597cf008b3bda" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_units" DROP CONSTRAINT "FK_eec8250932214e597cf008b3bda"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_units" DROP CONSTRAINT "FK_b6e7bce3c39542d895a7c09a306"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" ADD "unit_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" ADD "record_id" uuid NOT NULL`,
		);
		await queryRunner.query(`DROP TABLE "record"."record_receiver_units"`);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" ADD CONSTRAINT "FK_a1d0bfcc8e98dac39313d56cbc8" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" ADD CONSTRAINT "FK_9d0b3b04373ada4db56b35d298f" FOREIGN KEY ("record_id") REFERENCES "record"."records"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}
}
