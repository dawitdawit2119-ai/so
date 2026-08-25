import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordStatus1748356675126 implements MigrationInterface {
	name = "RecordStatus1748356675126";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" DROP CONSTRAINT "FK_d2c81fe85194b653ed6e10d74c0"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" ADD CONSTRAINT "FK_d2c81fe85194b653ed6e10d74c0" FOREIGN KEY ("employee_positoin_id") REFERENCES "iam"."employee_positions"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" DROP CONSTRAINT "FK_d2c81fe85194b653ed6e10d74c0"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" ADD CONSTRAINT "FK_d2c81fe85194b653ed6e10d74c0" FOREIGN KEY ("employee_positoin_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE CASCADE`,
		);
	}
}
