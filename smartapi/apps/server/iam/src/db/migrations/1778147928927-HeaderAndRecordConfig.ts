import { MigrationInterface, QueryRunner } from "typeorm";

export class HeaderAndRecordConfig1778147928927 implements MigrationInterface {
	name = "HeaderAndRecordConfig1778147928927";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "should_direct_record_have_header_and_footer" boolean NOT NULL DEFAULT true`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "should_direct_record_have_header_and_footer"`,
		);
	}
}
