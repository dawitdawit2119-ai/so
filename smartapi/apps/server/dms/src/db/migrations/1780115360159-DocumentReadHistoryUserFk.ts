import { MigrationInterface, QueryRunner } from "typeorm";

export class DocumentReadHistoryUserFk1780115360159
	implements MigrationInterface
{
	name = "DocumentReadHistoryUserFk1780115360159";

	public async up(queryRunner: QueryRunner): Promise<void> {
		const [column] = await queryRunner.query(`
			SELECT data_type
			FROM information_schema.columns
			WHERE table_schema = 'dms'
				AND table_name = 'document_read_histories'
				AND column_name = 'user_id'
		`);

		if (!column) {
			return;
		}

		if (column.data_type !== "uuid") {
			await queryRunner.query(`
				ALTER TABLE "dms"."document_read_histories"
				ALTER COLUMN "user_id" TYPE uuid USING "user_id"::uuid
			`);
		}

		const [existingFk] = await queryRunner.query(`
			SELECT 1
			FROM information_schema.table_constraints
			WHERE constraint_schema = 'dms'
				AND table_name = 'document_read_histories'
				AND constraint_name = 'FK_document_read_histories_user_id'
		`);

		if (!existingFk) {
			await queryRunner.query(`
				ALTER TABLE "dms"."document_read_histories"
				ADD CONSTRAINT "FK_document_read_histories_user_id"
				FOREIGN KEY ("user_id") REFERENCES "iam"."users"("id")
				ON DELETE CASCADE ON UPDATE CASCADE
			`);
		}
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
			ALTER TABLE "dms"."document_read_histories"
			DROP CONSTRAINT IF EXISTS "FK_document_read_histories_user_id"
		`);
		await queryRunner.query(`
			ALTER TABLE "dms"."document_read_histories"
			ALTER COLUMN "user_id" TYPE character varying
		`);
	}
}
