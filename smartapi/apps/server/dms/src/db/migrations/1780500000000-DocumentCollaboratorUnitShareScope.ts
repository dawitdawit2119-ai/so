import { MigrationInterface, QueryRunner } from "typeorm";

export class DocumentCollaboratorUnitShareScope1780500000000
	implements MigrationInterface
{
	name = "DocumentCollaboratorUnitShareScope1780500000000";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborator_units" ADD "share_scope" character varying NOT NULL DEFAULT 'department'`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborator_units" ADD "parent_unit_id" uuid`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborator_units" DROP COLUMN "parent_unit_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborator_units" DROP COLUMN "share_scope"`,
		);
	}
}
