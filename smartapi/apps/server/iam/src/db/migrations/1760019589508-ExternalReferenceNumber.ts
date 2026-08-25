import { MigrationInterface, QueryRunner } from "typeorm";

export class ExternalReferenceNumber1760019589508
	implements MigrationInterface
{
	name = "ExternalReferenceNumber1760019589508";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "external_reference_number_prefix" character varying`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "external_reference_number_prefix"`,
		);
	}
}
