import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordStatus1748353152008 implements MigrationInterface {
	name = "RecordStatus1748353152008";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP CONSTRAINT "FK_c0b2ae8defe1f46e96a5d548213"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ALTER COLUMN "seal_id" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ALTER COLUMN "html" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ALTER COLUMN "cc" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD CONSTRAINT "FK_c0b2ae8defe1f46e96a5d548213" FOREIGN KEY ("seal_id") REFERENCES "iam"."seals"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP CONSTRAINT "FK_c0b2ae8defe1f46e96a5d548213"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ALTER COLUMN "cc" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ALTER COLUMN "html" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ALTER COLUMN "seal_id" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD CONSTRAINT "FK_c0b2ae8defe1f46e96a5d548213" FOREIGN KEY ("seal_id") REFERENCES "iam"."seals"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
	}
}
