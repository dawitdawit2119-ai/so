import { MigrationInterface, QueryRunner } from "typeorm";

export class InternalMemoSignatureOnTop1780312859819
	implements MigrationInterface
{
	name = "InternalMemoSignatureOnTop1780312859819";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "internal_memo_signature_on_top"`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "internal_memo_signature_on_top" boolean NOT NULL DEFAULT false`,
		);
	}
}
