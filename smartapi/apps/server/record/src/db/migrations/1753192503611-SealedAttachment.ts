import { MigrationInterface, QueryRunner } from "typeorm";

export class SealedAttachment1753192503611 implements MigrationInterface {
	name = "SealedAttachment1753192503611";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" ADD "completed_at" TIMESTAMP WITH TIME ZONE`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" ADD "completed_by_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" ADD CONSTRAINT "FK_be4b847d206963f25c9fa55378a" FOREIGN KEY ("completed_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" DROP CONSTRAINT "FK_be4b847d206963f25c9fa55378a"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" DROP COLUMN "completed_by_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" DROP COLUMN "completed_at"`,
		);
	}
}
