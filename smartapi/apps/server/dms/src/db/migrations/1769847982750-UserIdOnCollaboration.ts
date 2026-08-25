import { MigrationInterface, QueryRunner } from "typeorm";

export class UserIdOnCollaboration1769847982750 implements MigrationInterface {
	name = "UserIdOnCollaboration1769847982750";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ADD "user_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ADD CONSTRAINT "FK_0d24ae2a3a2545c802ed7f1ae0f" FOREIGN KEY ("user_id") REFERENCES "iam"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" DROP CONSTRAINT "FK_0d24ae2a3a2545c802ed7f1ae0f"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" DROP COLUMN "user_id"`,
		);
	}
}
