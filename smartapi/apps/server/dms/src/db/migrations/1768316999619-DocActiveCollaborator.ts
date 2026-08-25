import { MigrationInterface, QueryRunner } from "typeorm";

export class DocActiveCollaborator1768316999619 implements MigrationInterface {
	name = "DocActiveCollaborator1768316999619";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ADD "is_active" boolean NOT NULL DEFAULT true`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" DROP COLUMN "is_active"`,
		);
	}
}
