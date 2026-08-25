import { MigrationInterface, QueryRunner } from "typeorm";

export class AllowedRecordReceiver1779791236133 implements MigrationInterface {
	name = "AllowedRecordReceiver1779791236133";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."allowed_record_receivers" DROP CONSTRAINT "FK_f27284b55b561bd19c210f514b0"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."allowed_record_receivers" DROP CONSTRAINT "UQ_f2078eb3a63de9942928cb8ba38"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."allowed_record_receivers" RENAME COLUMN "position_id" TO "position_type_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."allowed_record_receivers" ADD CONSTRAINT "UQ_c48e26892cdb4e630ff550d1320" UNIQUE ("unit_id", "position_type_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."allowed_record_receivers" ADD CONSTRAINT "FK_46440e9e4db5bc15e46f28b3096" FOREIGN KEY ("position_type_id") REFERENCES "iam"."position_types"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."allowed_record_receivers" DROP CONSTRAINT "FK_46440e9e4db5bc15e46f28b3096"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."allowed_record_receivers" DROP CONSTRAINT "UQ_c48e26892cdb4e630ff550d1320"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."allowed_record_receivers" RENAME COLUMN "position_type_id" TO "position_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."allowed_record_receivers" ADD CONSTRAINT "UQ_f2078eb3a63de9942928cb8ba38" UNIQUE ("unit_id", "position_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."allowed_record_receivers" ADD CONSTRAINT "FK_f27284b55b561bd19c210f514b0" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}
}
