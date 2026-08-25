import { MigrationInterface, QueryRunner } from "typeorm";

export class IsUrgentRecord1759763007377 implements MigrationInterface {
	name = "IsUrgentRecord1759763007377";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "is_urgent" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD "is_urgent" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP COLUMN "is_urgent"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "is_urgent"`,
		);
	}
}
