import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordCommentUniqueConstainan1778519354012
	implements MigrationInterface
{
	name = "RecordCommentUniqueConstainan1778519354012";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborator_comments" ADD CONSTRAINT "uq_record_collaborator_version" UNIQUE ("record_id", "version", "record_collaborator_id")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborator_comments" DROP CONSTRAINT "uq_record_collaborator_version"`,
		);
	}
}
