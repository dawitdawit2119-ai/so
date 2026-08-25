import { MigrationInterface, QueryRunner } from "typeorm";

export class RecCollabAmharicCreatedAt1761559326635
	implements MigrationInterface
{
	name = "RecCollabAmharicCreatedAt1761559326635";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" ADD "amharic_created_at" text`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" DROP COLUMN "amharic_created_at"`,
		);
	}
}
