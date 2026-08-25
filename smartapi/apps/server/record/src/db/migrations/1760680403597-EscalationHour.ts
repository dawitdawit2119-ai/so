import { MigrationInterface, QueryRunner } from "typeorm";

export class EscalationHour1760680403597 implements MigrationInterface {
	name = "EscalationHour1760680403597";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" ADD "review_start_date" TIMESTAMP WITH TIME ZONE`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" ADD "amharic_review_start_date" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" ADD "on_review" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" ADD "review_start_date" TIMESTAMP WITH TIME ZONE`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" ADD "amharic_review_start_date" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" DROP CONSTRAINT "FK_a1b24a1152d6e290595e602f476"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" ALTER COLUMN "employee_position_id" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" ADD CONSTRAINT "FK_a1b24a1152d6e290595e602f476" FOREIGN KEY ("employee_position_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" DROP CONSTRAINT "FK_a1b24a1152d6e290595e602f476"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" ALTER COLUMN "employee_position_id" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" ADD CONSTRAINT "FK_a1b24a1152d6e290595e602f476" FOREIGN KEY ("employee_position_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" DROP COLUMN "amharic_review_start_date"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" DROP COLUMN "review_start_date"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" DROP COLUMN "on_review"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" DROP COLUMN "amharic_review_start_date"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" DROP COLUMN "review_start_date"`,
		);
	}
}
