import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordStatus1748352536905 implements MigrationInterface {
	name = "RecordStatus1748352536905";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP CONSTRAINT "FK_f7e4ab5cfa7bcea09d5513f4c42"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD CONSTRAINT "fk_record_type" FOREIGN KEY ("record_type") REFERENCES "record"."record_types"("key") ON DELETE NO ACTION ON UPDATE CASCADE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP CONSTRAINT "fk_record_type"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD CONSTRAINT "FK_f7e4ab5cfa7bcea09d5513f4c42" FOREIGN KEY ("record_type") REFERENCES "record"."record_types"("key") ON DELETE NO ACTION ON UPDATE CASCADE`,
		);
	}
}
