import { MigrationInterface, QueryRunner } from "typeorm";

export class InternalMemoSignatureOnTop1780120000000
	implements MigrationInterface
{
	name = "InternalMemoSignatureOnTop1780120000000";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "internal_memo_signature_on_top" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "internal_memo_signature_on_top"`,
		);
	}
}
