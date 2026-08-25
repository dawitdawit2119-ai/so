import { MigrationInterface, QueryRunner } from "typeorm";

/** Grants organization and unit administrators access to settings-managed features. */
export class AdminManageSettingsPermission1786779183463
	implements MigrationInterface
{
	name = "AdminManageSettingsPermission1786779183463";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
			INSERT INTO "iam"."role_permissions" ("id", "role_id", "permission_id")
			SELECT uuid_generate_v4(), role.id, permission.id
			FROM "iam"."roles" role
			JOIN "iam"."permissions" permission
				ON permission.key = 'can:manageSettings'
			WHERE role.key IN ('organization_admin', 'unit_admin')
				AND NOT EXISTS (
					SELECT 1
					FROM "iam"."role_permissions" role_permission
					WHERE role_permission.role_id = role.id
						AND role_permission.permission_id = permission.id
				)
		`);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
			DELETE FROM "iam"."role_permissions" role_permission
			USING "iam"."roles" role, "iam"."permissions" permission
			WHERE role_permission.role_id = role.id
				AND role_permission.permission_id = permission.id
				AND role.key IN ('organization_admin', 'unit_admin')
				AND permission.key = 'can:manageSettings'
		`);
	}
}
