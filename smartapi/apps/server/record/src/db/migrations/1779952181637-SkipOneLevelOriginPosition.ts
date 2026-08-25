import { MigrationInterface, QueryRunner } from "typeorm";

export class SkipOneLevelOriginPosition1779952181637
	implements MigrationInterface
{
	name = "SkipOneLevelOriginPosition1779952181637";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "skip_one_level" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "skip_one_level"`,
		);
	}
}
