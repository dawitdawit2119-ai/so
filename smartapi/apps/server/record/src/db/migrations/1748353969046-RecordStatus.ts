import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordStatus1748353969046 implements MigrationInterface {
	name = "RecordStatus1748353969046";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" DROP CONSTRAINT "FK_bb14739ba766d8e6a1ab6a60541"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" DROP COLUMN "employeeId"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" DROP COLUMN "employee_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" ADD "employee_positoin_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" ADD CONSTRAINT "FK_d2c81fe85194b653ed6e10d74c0" FOREIGN KEY ("employee_positoin_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE CASCADE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" DROP CONSTRAINT "FK_d2c81fe85194b653ed6e10d74c0"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" DROP COLUMN "employee_positoin_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" ADD "employee_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" ADD "employeeId" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" ADD CONSTRAINT "FK_bb14739ba766d8e6a1ab6a60541" FOREIGN KEY ("employee_id") REFERENCES "iam"."employees"("id") ON DELETE NO ACTION ON UPDATE CASCADE`,
		);
	}
}
