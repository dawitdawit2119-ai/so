import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordReceivingIds1749890758639 implements MigrationInterface {
	name = "RecordReceivingIds1749890758639";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" DROP CONSTRAINT "FK_59c117613a8dac7020f5e7eae77"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" DROP CONSTRAINT "FK_7f460903444ea0867a29a14e697"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" DROP COLUMN "record_content_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" DROP COLUMN "position_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "receiving_unit_ids"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" ADD "record_content_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" ADD "position_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" ADD "record_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" ADD "unit_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" ADD CONSTRAINT "FK_59c117613a8dac7020f5e7eae77" FOREIGN KEY ("record_content_id") REFERENCES "record"."record_contents"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" ADD CONSTRAINT "FK_7f460903444ea0867a29a14e697" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" ADD CONSTRAINT "FK_9d0b3b04373ada4db56b35d298f" FOREIGN KEY ("record_id") REFERENCES "record"."records"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" ADD CONSTRAINT "FK_a1d0bfcc8e98dac39313d56cbc8" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" DROP CONSTRAINT "FK_a1d0bfcc8e98dac39313d56cbc8"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" DROP CONSTRAINT "FK_9d0b3b04373ada4db56b35d298f"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" DROP CONSTRAINT "FK_7f460903444ea0867a29a14e697"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" DROP CONSTRAINT "FK_59c117613a8dac7020f5e7eae77"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" DROP COLUMN "unit_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" DROP COLUMN "record_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" DROP COLUMN "position_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" DROP COLUMN "record_content_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "receiving_unit_ids" text array NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" ADD "position_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" ADD "record_content_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" ADD CONSTRAINT "FK_7f460903444ea0867a29a14e697" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" ADD CONSTRAINT "FK_59c117613a8dac7020f5e7eae77" FOREIGN KEY ("record_content_id") REFERENCES "record"."record_contents"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}
}
