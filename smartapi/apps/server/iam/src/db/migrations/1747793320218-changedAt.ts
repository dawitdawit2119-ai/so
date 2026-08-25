import { MigrationInterface, QueryRunner } from "typeorm";

export class ChangedAt1747793320218 implements MigrationInterface {
	name = "ChangedAt1747793320218";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."user_credentials" ADD "changed_at" TIMESTAMP WITH TIME ZONE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."user_credentials" DROP COLUMN "changed_at"`,
		);
	}
}
