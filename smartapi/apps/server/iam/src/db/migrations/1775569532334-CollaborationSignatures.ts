import { MigrationInterface, QueryRunner } from "typeorm";

export class CollaborationSignatures1775569532334
	implements MigrationInterface
{
	name = "CollaborationSignatures1775569532334";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "should_collaborator_always_sign" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "wait_all_collaborators_before_action" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "should_include_for_your_reference_in_cc" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "wait_all_collaborators_before_action"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "should_collaborator_always_sign"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "should_include_for_your_reference_in_cc"`,
		);
	}
}
