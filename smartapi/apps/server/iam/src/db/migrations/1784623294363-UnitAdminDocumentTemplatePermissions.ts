import { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Grants unit_admin create/update/delete document template permissions.
 * Idempotent: safe if permissions or role bindings already exist.
 */
export class UnitAdminDocumentTemplatePermissions1784623294363
	implements MigrationInterface
{
	name = "UnitAdminDocumentTemplatePermissions1784623294363";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
			INSERT INTO "iam"."permissions" ("id", "key", "name", "application_id")
			SELECT
				v.id,
				v.key,
				v.name::jsonb,
				a.id
			FROM (
				VALUES
					(
						'029b5993-0000-0000-0000-000000000020'::uuid,
						'can:create:document_template',
						'{"en":"Create Document Template","am":"የዶክመንት ቴምፕሌት ፍጠር"}'
					),
					(
						'029b5993-0000-0000-0000-000000000021'::uuid,
						'can:update:document_template',
						'{"en":"Update Document Template","am":"የዶክመንት ቴምፕሌት አዘምን"}'
					),
					(
						'029b5993-0000-0000-0000-000000000022'::uuid,
						'can:delete:document_template',
						'{"en":"Delete Document Template","am":"የዶክመንት ቴምፕሌት አጥፋ"}'
					)
			) AS v(id, key, name)
			LEFT JOIN "iam"."application" a ON a.key = 'dms'
			WHERE NOT EXISTS (
				SELECT 1 FROM "iam"."permissions" p WHERE p.key = v.key
			)
		`);

		await queryRunner.query(`
			INSERT INTO "iam"."role_permissions" ("id", "role_id", "permission_id")
			SELECT
				uuid_generate_v4(),
				r.id,
				p.id
			FROM "iam"."roles" r
			CROSS JOIN "iam"."permissions" p
			WHERE r.key = 'unit_admin'
				AND p.key IN (
					'can:create:document_template',
					'can:update:document_template',
					'can:delete:document_template'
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
		await queryRunner.query(`
			DELETE FROM "iam"."role_permissions" rp
			USING "iam"."roles" r, "iam"."permissions" p
			WHERE rp.role_id = r.id
				AND rp.permission_id = p.id
				AND r.key = 'unit_admin'
				AND p.key IN (
					'can:create:document_template',
					'can:update:document_template',
					'can:delete:document_template'
				)
		`);
	}
}
