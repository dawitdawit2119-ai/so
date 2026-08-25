import { MigrationInterface, QueryRunner } from "typeorm";

export class AddRemarkColumnToExpectationEntity1782703605597
	implements MigrationInterface
{
	name = "AddRemarkColumnToExpectationEntity1782703605597";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" ADD "remark" character varying`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" DROP COLUMN "remark"`,
		);
	}
}
