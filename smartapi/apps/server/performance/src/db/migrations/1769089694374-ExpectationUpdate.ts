import { MigrationInterface, QueryRunner } from "typeorm";

export class ExpectationUpdate1769089694374 implements MigrationInterface {
	name = "ExpectationUpdate1769089694374";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" ADD "detail_task_participant_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" ADD CONSTRAINT "FK_e199fa9bc07dd36719bd5a31829" FOREIGN KEY ("detail_task_participant_id") REFERENCES "performance"."detail_task_participant"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" DROP CONSTRAINT "FK_e199fa9bc07dd36719bd5a31829"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" DROP COLUMN "detail_task_participant_id"`,
		);
	}
}
