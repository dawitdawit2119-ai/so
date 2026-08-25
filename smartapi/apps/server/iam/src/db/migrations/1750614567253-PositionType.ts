import { MigrationInterface, QueryRunner } from "typeorm";

export class PositionType1750614567253 implements MigrationInterface {
	name = "PositionType1750614567253";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_permissions" DROP CONSTRAINT "FK_417d6a43d796f72250910cf19a2"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_permissions" DROP CONSTRAINT "FK_89a8d2297d98ea2e80a8bd7011f"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_permissions" DROP COLUMN "positionTypeId"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_permissions" DROP COLUMN "permissionId"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_permissions" ADD CONSTRAINT "FK_96d896f873ef2f8fe11b765ff97" FOREIGN KEY ("position_type_id") REFERENCES "iam"."position_types"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_permissions" ADD CONSTRAINT "FK_da07c81f9df3affab9ddf7c67f9" FOREIGN KEY ("permission_id") REFERENCES "iam"."permissions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_permissions" DROP CONSTRAINT "FK_da07c81f9df3affab9ddf7c67f9"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_permissions" DROP CONSTRAINT "FK_96d896f873ef2f8fe11b765ff97"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_permissions" ADD "permissionId" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_permissions" ADD "positionTypeId" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_permissions" ADD CONSTRAINT "FK_89a8d2297d98ea2e80a8bd7011f" FOREIGN KEY ("permissionId") REFERENCES "iam"."permissions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_permissions" ADD CONSTRAINT "FK_417d6a43d796f72250910cf19a2" FOREIGN KEY ("positionTypeId") REFERENCES "iam"."position_types"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}
}
