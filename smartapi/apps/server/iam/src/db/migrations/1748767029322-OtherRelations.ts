import { MigrationInterface, QueryRunner } from "typeorm";

export class OtherRelations1748767029322 implements MigrationInterface {
	name = "OtherRelations1748767029322";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD "unit_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD CONSTRAINT "FK_a1a45c4bb41c74004bca1117e81" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP CONSTRAINT "FK_a1a45c4bb41c74004bca1117e81"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP COLUMN "unit_id"`,
		);
	}
}
