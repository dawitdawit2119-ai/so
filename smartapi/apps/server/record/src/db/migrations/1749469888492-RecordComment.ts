import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordComment1749469888492 implements MigrationInterface {
	name = "RecordComment1749469888492";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" ADD "comment" text`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" DROP COLUMN "comment"`,
		);
	}
}
