import { MigrationInterface, QueryRunner } from "typeorm";

export class QueueUQ1763584099543 implements MigrationInterface {
	name = "QueueUQ1763584099543";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" ADD CONSTRAINT "UQ_26c21ef6a190bb598a8fb97ba3e" UNIQUE ("working_day_id", "position_in_queue", "unit_id")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" DROP CONSTRAINT "UQ_26c21ef6a190bb598a8fb97ba3e"`,
		);
	}
}
