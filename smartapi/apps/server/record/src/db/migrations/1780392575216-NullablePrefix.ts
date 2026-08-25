import { MigrationInterface, QueryRunner } from "typeorm";

export class NullablePrefix1780392575216 implements MigrationInterface {
	name = "NullablePrefix1780392575216";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" DROP CONSTRAINT "fk_record_type_prefix"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" ALTER COLUMN "record_type" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" ADD CONSTRAINT "fk_record_type_prefix" FOREIGN KEY ("record_type") REFERENCES "record"."record_types"("key") ON DELETE NO ACTION ON UPDATE CASCADE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" DROP CONSTRAINT "fk_record_type_prefix"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" ALTER COLUMN "record_type" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" ADD CONSTRAINT "fk_record_type_prefix" FOREIGN KEY ("record_type") REFERENCES "record"."record_types"("key") ON DELETE NO ACTION ON UPDATE CASCADE`,
		);
	}
}
