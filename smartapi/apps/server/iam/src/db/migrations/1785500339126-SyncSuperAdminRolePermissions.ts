import { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Syncs iam.role_permissions for the super_admin role with every permission key
 * assigned to SUPER_ADMIN in the seed files (role.seed, iam, dms, chronicle).
 * Idempotent: only inserts missing bindings; does not create permission rows.
 */
const SUPER_ADMIN_PERMISSION_KEYS = [
	// Core (role.seed.ts)
	"create:organization",
	"activate:organization",
	"can:activateUser",
	"can:viewAllUsers",
	"manage:organizationAdmin",
	"manage:unitAdmin",
	"can:debarOrganization",
	"can:setUserRequirementDocument",
	"can:approveNewUser",
	"can:approveEmployeePositionChange",
	"can:viewEmployeePositionChangeRequests",
	"can:manageCustomerComplaints",
	"can:seeUnitsDashboard",
	"can:searchRecords",
	"can:view:dms_reports",
	"can:create:site",
	"can:find_all:site",
	"can:update:site",
	"can:delete:site",

	// IAM (iam.seed.role.permission.ts)
	"can:create:role",
	"can:update:role",
	"can:delete:role",
	"can:update:permission",
	"can:delete:permission",
	"can:create:role_permission",
	"can:delete:role_permission",
	"can:view:role_permission",
	"can:create:user_role",
	"can:delete:user_role",
	"can:view:user_role",
	"can:create:position_permission",
	"can:delete:position_permission",
	"can:view:position_permission",
	"can:find_all:organization",
	"can:update:organization",
	"can:delete:organization",
	"can:create:unit",
	"can:update:unit",
	"can:delete:unit",
	"can:create:default_unit",
	"can:update:default_unit",
	"can:delete:default_unit",
	"can:create:default_position",
	"can:update:default_position",
	"can:delete:default_position",
	"can:create:organization_type",
	"can:update:organization_type",
	"can:delete:organization_type",
	"can:create:system_configuration",
	"can:update:system_configuration",
	"can:delete:system_configuration",

	// DMS (dms.seed.role.permissions.ts)
	"can:create:retention_policy",
	"can:update:retention_policy",
	"can:delete:retention_policy",
	"can:create:organization_size_limit",
	"can:update:organization_size_limit",
	"can:delete:organization_size_limit",
	"can:create:document_template",
	"can:update:document_template",
	"can:delete:document_template",

	// Chronicle (chronicle.seed.role.permissions.ts)
	"can:create:file_type",
	"can:update:file_type",
	"can:delete:file_type",
	"can:create:mime_type",
	"can:update:mime_type",
	"can:delete:mime_type",
] as const;

export class SyncSuperAdminRolePermissions1785500339126
	implements MigrationInterface
{
	name = "SyncSuperAdminRolePermissions1785500339126";

	public async up(queryRunner: QueryRunner): Promise<void> {
		const keysSql = SUPER_ADMIN_PERMISSION_KEYS.map((k) => `'${k}'`).join(
			",\n\t\t\t\t\t",
		);

		await queryRunner.query(`
			INSERT INTO "iam"."role_permissions" ("id", "role_id", "permission_id")
			SELECT
				uuid_generate_v4(),
				r.id,
				p.id
			FROM "iam"."roles" r
			CROSS JOIN "iam"."permissions" p
			WHERE r.key = 'super_admin'
				AND p.key IN (
					${keysSql}
				)
				AND NOT EXISTS (
					SELECT 1
					FROM "iam"."role_permissions" rp
					WHERE rp.role_id = r.id
						AND rp.permission_id = p.id
				)
		`);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		const keysSql = SUPER_ADMIN_PERMISSION_KEYS.map((k) => `'${k}'`).join(
			",\n\t\t\t\t\t",
		);

		await queryRunner.query(`
			DELETE FROM "iam"."role_permissions" rp
			USING "iam"."roles" r, "iam"."permissions" p
			WHERE rp.role_id = r.id
				AND rp.permission_id = p.id
				AND r.key = 'super_admin'
				AND p.key IN (
					${keysSql}
				)
		`);
	}
}
