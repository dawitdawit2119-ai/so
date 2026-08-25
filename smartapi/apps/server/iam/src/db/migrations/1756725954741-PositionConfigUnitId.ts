import { MigrationInterface, QueryRunner } from "typeorm";

export class PositionConfigUnitId1756725954741 implements MigrationInterface {
	name = "PositionConfigUnitId1756725954741";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."position_types" ADD "unit_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_types" ADD CONSTRAINT "FK_5e8d194a67300857cc1817d3e23" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."position_types" DROP CONSTRAINT "FK_5e8d194a67300857cc1817d3e23"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_types" DROP COLUMN "unit_id"`,
		);
	}
}
