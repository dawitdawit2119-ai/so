import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordStatus1748356240872 implements MigrationInterface {
	name = "RecordStatus1748356240872";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" ALTER COLUMN "sign_status" SET DEFAULT 'draft'`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" ALTER COLUMN "sign_status" DROP DEFAULT`,
		);
	}
}
