import { MigrationInterface, QueryRunner } from "typeorm";

export class DocumentCollaboratorUnitPositionShare1781594585217
	implements MigrationInterface
{
	name = "DocumentCollaboratorUnitPositionShare1781594585217";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE UNIQUE INDEX IF NOT EXISTS "UQ_document_position_share" ON "dms"."document_collaborator_units" ("document_id", "parent_unit_id") WHERE "document_id" IS NOT NULL AND "share_scope" = 'position' AND "parent_unit_id" IS NOT NULL`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX IF NOT EXISTS "UQ_folder_position_share" ON "dms"."document_collaborator_units" ("folder_id", "parent_unit_id") WHERE "folder_id" IS NOT NULL AND "share_scope" = 'position' AND "parent_unit_id" IS NOT NULL`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`DROP INDEX IF EXISTS "dms"."UQ_folder_position_share"`,
		);
		await queryRunner.query(
			`DROP INDEX IF EXISTS "dms"."UQ_document_position_share"`,
		);
	}
}
