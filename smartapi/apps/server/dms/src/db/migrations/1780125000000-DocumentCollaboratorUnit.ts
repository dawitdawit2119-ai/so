import { MigrationInterface, QueryRunner } from "typeorm";

export class DocumentCollaboratorUnit1780125000000
	implements MigrationInterface
{
	name = "DocumentCollaboratorUnit1780125000000";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "dms"."document_collaborator_units" (
				"created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
				"updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(),
				"amharic_created_at" character varying,
				"amharic_updated_at" character varying,
				"id" uuid NOT NULL DEFAULT uuid_generate_v4(),
				"is_active" boolean NOT NULL DEFAULT true,
				"document_id" uuid,
				"folder_id" uuid,
				"unit_id" uuid NOT NULL,
				"role" character varying NOT NULL DEFAULT 'viewer',
				"can_download" boolean NOT NULL DEFAULT true,
				CONSTRAINT "PK_document_collaborator_units" PRIMARY KEY ("id"),
				CONSTRAINT "CHK_document_collaborator_units_scope" CHECK (
					("document_id" IS NOT NULL AND "folder_id" IS NULL)
					OR ("document_id" IS NULL AND "folder_id" IS NOT NULL)
				)
			)`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborator_units" ADD CONSTRAINT "UQ_document_unit_collaborator" UNIQUE ("document_id", "unit_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborator_units" ADD CONSTRAINT "UQ_folder_unit_collaborator" UNIQUE ("folder_id", "unit_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborator_units" ADD CONSTRAINT "FK_document_collaborator_units_document" FOREIGN KEY ("document_id") REFERENCES "dms"."documents"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborator_units" ADD CONSTRAINT "FK_document_collaborator_units_folder" FOREIGN KEY ("folder_id") REFERENCES "dms"."folders"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborator_units" ADD CONSTRAINT "FK_document_collaborator_units_unit" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ADD "shared_unit_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ADD CONSTRAINT "FK_document_collaborators_shared_unit" FOREIGN KEY ("shared_unit_id") REFERENCES "dms"."document_collaborator_units"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" DROP CONSTRAINT "FK_document_collaborators_shared_unit"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" DROP COLUMN "shared_unit_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborator_units" DROP CONSTRAINT "FK_document_collaborator_units_unit"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborator_units" DROP CONSTRAINT "FK_document_collaborator_units_folder"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborator_units" DROP CONSTRAINT "FK_document_collaborator_units_document"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborator_units" DROP CONSTRAINT "UQ_folder_unit_collaborator"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborator_units" DROP CONSTRAINT "UQ_document_unit_collaborator"`,
		);
		await queryRunner.query(`DROP TABLE "dms"."document_collaborator_units"`);
	}
}
