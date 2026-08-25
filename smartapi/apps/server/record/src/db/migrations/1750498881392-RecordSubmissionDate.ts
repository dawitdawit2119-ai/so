import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordSubmissionDate1750498881392 implements MigrationInterface {
	name = "RecordSubmissionDate1750498881392";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" DROP CONSTRAINT "FK_b1a41359b98dea7ea79d9b6323a"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" ALTER COLUMN "outgoing_instance_id" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" ADD CONSTRAINT "FK_b1a41359b98dea7ea79d9b6323a" FOREIGN KEY ("outgoing_instance_id") REFERENCES "record"."outgoing_instance"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" DROP CONSTRAINT "FK_b1a41359b98dea7ea79d9b6323a"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" ALTER COLUMN "outgoing_instance_id" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" ADD CONSTRAINT "FK_b1a41359b98dea7ea79d9b6323a" FOREIGN KEY ("outgoing_instance_id") REFERENCES "record"."outgoing_instance"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}
}
