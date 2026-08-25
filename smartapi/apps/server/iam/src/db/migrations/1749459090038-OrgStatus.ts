import { MigrationInterface, QueryRunner } from "typeorm";

export class OrgStatus1749459090038 implements MigrationInterface {
	name = "OrgStatus1749459090038";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."organizations" ADD "status" character varying NOT NULL DEFAULT 'Active'`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP CONSTRAINT "FK_a1a45c4bb41c74004bca1117e81"`,
		);
	}
}
