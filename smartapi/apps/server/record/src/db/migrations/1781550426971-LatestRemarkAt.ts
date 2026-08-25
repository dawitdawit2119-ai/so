import { MigrationInterface, QueryRunner } from "typeorm";

export class LatestRemarkAt1781550426971 implements MigrationInterface {
	name = "LatestRemarkAt1781550426971";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD COLUMN "latest_remark_at" TIMESTAMP WITH TIME ZONE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP COLUMN "latest_remark_at"`,
		);
	}
}
