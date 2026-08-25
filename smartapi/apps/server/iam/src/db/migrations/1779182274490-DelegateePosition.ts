import { MigrationInterface, QueryRunner } from "typeorm";

export class DelegateePosition1779182274490 implements MigrationInterface {
	name = "DelegateePosition1779182274490";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD "delegatee_position_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD CONSTRAINT "FK_51060ced9431277f642b6a64a8e" FOREIGN KEY ("delegatee_position_id") REFERENCES "iam"."positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP CONSTRAINT "FK_51060ced9431277f642b6a64a8e"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP COLUMN "delegatee_position_id"`,
		);
	}
}
