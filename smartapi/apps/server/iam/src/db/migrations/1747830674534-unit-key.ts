import { MigrationInterface, QueryRunner } from "typeorm";

export class UnitKey1747830674534 implements MigrationInterface {
	name = "UnitKey1747830674534";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."units" DROP CONSTRAINT "UQ_308197c2ebc78ea597a2679adc1"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."units" ADD CONSTRAINT "UQ_b4519c52638fb736db972a9b518" UNIQUE ("key", "organization_id")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."units" DROP CONSTRAINT "UQ_b4519c52638fb736db972a9b518"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."units" ADD CONSTRAINT "UQ_308197c2ebc78ea597a2679adc1" UNIQUE ("key")`,
		);
	}
}
