import { MigrationInterface, QueryRunner } from "typeorm";

export class IsSecuredContent1756217057640 implements MigrationInterface {
	name = "IsSecuredContent1756217057640";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD "is_secured" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP COLUMN "is_secured"`,
		);
	}
}
