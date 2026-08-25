import { MigrationInterface, QueryRunner } from "typeorm";

export class InternalMemoReferenceNumber1778322611415
	implements MigrationInterface
{
	name = "InternalMemoReferenceNumber1778322611415";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "internal_memo_has_reference_number" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "internal_memo_has_reference_number"`,
		);
	}
}
