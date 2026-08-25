import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordBox1748978504841 implements MigrationInterface {
	name = "RecordBox1748978504841";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_box" ADD "record_type" character varying NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_box" ADD CONSTRAINT "fk_record_box_type" FOREIGN KEY ("record_type") REFERENCES "record"."record_types"("key") ON DELETE NO ACTION ON UPDATE CASCADE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_box" DROP CONSTRAINT "fk_record_box_type"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_box" DROP COLUMN "record_type"`,
		);
	}
}
