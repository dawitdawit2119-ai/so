import { MigrationInterface, QueryRunner } from "typeorm";

export class UserRoleOrganizatoin1751095710013 implements MigrationInterface {
	name = "UserRoleOrganizatoin1751095710013";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."user_roles" ADD "organization_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_roles" ADD CONSTRAINT "FK_1503dd4274109b89d2429101e42" FOREIGN KEY ("organization_id") REFERENCES "iam"."organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."user_roles" DROP CONSTRAINT "FK_1503dd4274109b89d2429101e42"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_roles" DROP COLUMN "organization_id"`,
		);
	}
}
