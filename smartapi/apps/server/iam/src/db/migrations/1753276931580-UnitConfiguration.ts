import { MigrationInterface, QueryRunner } from "typeorm";

export class UnitConfiguration1753276931580 implements MigrationInterface {
	name = "UnitConfiguration1753276931580";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP CONSTRAINT "FK_1dcf4a31e44785bcced1b9ecde1"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" RENAME COLUMN "unitId" TO "unit_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ALTER COLUMN "unit_id" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD CONSTRAINT "FK_05b0fc48a3fd6a3e1479b88f871" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP CONSTRAINT "FK_05b0fc48a3fd6a3e1479b88f871"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ALTER COLUMN "unit_id" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" RENAME COLUMN "unit_id" TO "unitId"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD CONSTRAINT "FK_1dcf4a31e44785bcced1b9ecde1" FOREIGN KEY ("unitId") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}
}
