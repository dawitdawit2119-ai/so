import { MigrationInterface, QueryRunner } from "typeorm";

export class UnitConfig1777708540251 implements MigrationInterface {
	name = "UnitConfig1777708540251";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "can_record_be_edited_by_collaborators" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "can_record_have_collaborators_name" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "can_record_be_edited_on_workflow" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "can_record_be_edited_on_workflow"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "can_record_have_collaborators_name"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "can_record_be_edited_by_collaborators"`,
		);
	}
}
