import { MigrationInterface, QueryRunner } from "typeorm";

export class Init1766825572908 implements MigrationInterface {
	name = "Init1766825572908";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_versions" ADD "is_latest" boolean NOT NULL DEFAULT true`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ADD "role" character varying NOT NULL DEFAULT 'viewer'`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" DROP COLUMN "role"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_versions" DROP COLUMN "is_latest"`,
		);
	}
}
