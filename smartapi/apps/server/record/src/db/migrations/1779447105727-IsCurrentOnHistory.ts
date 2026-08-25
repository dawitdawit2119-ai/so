import { MigrationInterface, QueryRunner } from "typeorm";

export class IsCurrentOnHistory1779447105727 implements MigrationInterface {
	name = "IsCurrentOnHistory1779447105727";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" ADD "is_current" boolean NOT NULL DEFAULT true`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" DROP COLUMN "is_current"`,
		);
	}
}
