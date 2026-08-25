import { MigrationInterface, QueryRunner } from "typeorm";

export class ReferenceNumberCountFirst1779952093702
	implements MigrationInterface
{
	name = "ReferenceNumberCountFirst1779952093702";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "reference_number_count_first" boolean NOT NULL DEFAULT true`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "reference_number_count_first"`,
		);
	}
}
