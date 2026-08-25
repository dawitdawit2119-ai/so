import { MigrationInterface, QueryRunner } from "typeorm";

export class DocumentCollaboratorUnitShareUniques1780700000000
	implements MigrationInterface
{
	name = "DocumentCollaboratorUnitShareUniques1780700000000";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborator_units" DROP CONSTRAINT IF EXISTS "UQ_document_unit_collaborator"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborator_units" DROP CONSTRAINT IF EXISTS "UQ_folder_unit_collaborator"`,
		);

		await queryRunner.query(
			`CREATE UNIQUE INDEX IF NOT EXISTS "UQ_document_org_unit_share" ON "dms"."document_collaborator_units" ("document_id", "unit_id") WHERE "document_id" IS NOT NULL AND ("share_scope" = 'unit' OR ("share_scope" = 'department' AND "parent_unit_id" IS NULL))`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX IF NOT EXISTS "UQ_folder_org_unit_share" ON "dms"."document_collaborator_units" ("folder_id", "unit_id") WHERE "folder_id" IS NOT NULL AND ("share_scope" = 'unit' OR ("share_scope" = 'department' AND "parent_unit_id" IS NULL))`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX IF NOT EXISTS "UQ_document_department_share" ON "dms"."document_collaborator_units" ("document_id", "parent_unit_id") WHERE "document_id" IS NOT NULL AND "share_scope" = 'department' AND "parent_unit_id" IS NOT NULL`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX IF NOT EXISTS "UQ_folder_department_share" ON "dms"."document_collaborator_units" ("folder_id", "parent_unit_id") WHERE "folder_id" IS NOT NULL AND "share_scope" = 'department' AND "parent_unit_id" IS NOT NULL`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX IF NOT EXISTS "UQ_document_team_share" ON "dms"."document_collaborator_units" ("document_id", "unit_id") WHERE "document_id" IS NOT NULL AND "share_scope" = 'team'`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX IF NOT EXISTS "UQ_folder_team_share" ON "dms"."document_collaborator_units" ("folder_id", "unit_id") WHERE "folder_id" IS NOT NULL AND "share_scope" = 'team'`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`DROP INDEX IF EXISTS "dms"."UQ_folder_team_share"`,
		);
		await queryRunner.query(
			`DROP INDEX IF EXISTS "dms"."UQ_document_team_share"`,
		);
		await queryRunner.query(
			`DROP INDEX IF EXISTS "dms"."UQ_folder_department_share"`,
		);
		await queryRunner.query(
			`DROP INDEX IF EXISTS "dms"."UQ_document_department_share"`,
		);
		await queryRunner.query(
			`DROP INDEX IF EXISTS "dms"."UQ_folder_org_unit_share"`,
		);
		await queryRunner.query(
			`DROP INDEX IF EXISTS "dms"."UQ_document_org_unit_share"`,
		);

		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborator_units" ADD CONSTRAINT "UQ_document_unit_collaborator" UNIQUE ("document_id", "unit_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborator_units" ADD CONSTRAINT "UQ_folder_unit_collaborator" UNIQUE ("folder_id", "unit_id")`,
		);
	}
}
