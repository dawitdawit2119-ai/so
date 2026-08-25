import { MigrationInterface, QueryRunner } from "typeorm";

export class RemoveVersionRecordComment1778523081102
	implements MigrationInterface
{
	name = "RemoveVersionRecordComment1778523081102";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborator_comments" DROP CONSTRAINT "uq_record_collaborator_version"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborator_comments" RENAME COLUMN "version" TO "record_content_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborator_comments" DROP COLUMN "record_content_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborator_comments" ADD "record_content_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborator_comments" ADD CONSTRAINT "uq_record_collaborator_content" UNIQUE ("record_content_id", "record_collaborator_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborator_comments" ADD CONSTRAINT "FK_20049a51f93d0db9fdeaa0eca45" FOREIGN KEY ("record_content_id") REFERENCES "record"."record_contents"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborator_comments" DROP CONSTRAINT "FK_20049a51f93d0db9fdeaa0eca45"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborator_comments" DROP CONSTRAINT "uq_record_collaborator_content"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborator_comments" DROP COLUMN "record_content_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborator_comments" ADD "record_content_id" integer`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborator_comments" RENAME COLUMN "record_content_id" TO "version"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborator_comments" ADD CONSTRAINT "uq_record_collaborator_version" UNIQUE ("record_id", "record_collaborator_id", "version")`,
		);
	}
}
