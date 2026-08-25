import { MigrationInterface, QueryRunner } from "typeorm";

export class PositionTypePermissionCascade1754664763667
	implements MigrationInterface
{
	name = "PositionTypePermissionCascade1754664763667";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_permissions" DROP CONSTRAINT "FK_96d896f873ef2f8fe11b765ff97"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_permissions" ADD CONSTRAINT "FK_96d896f873ef2f8fe11b765ff97" FOREIGN KEY ("position_type_id") REFERENCES "iam"."position_types"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_permissions" DROP CONSTRAINT "FK_96d896f873ef2f8fe11b765ff97"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_permissions" ADD CONSTRAINT "FK_96d896f873ef2f8fe11b765ff97" FOREIGN KEY ("position_type_id") REFERENCES "iam"."position_types"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}
}
