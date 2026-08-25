import { MigrationInterface, QueryRunner } from "typeorm";

export class FinalRecordLookGenerated1758868986421
	implements MigrationInterface
{
	name = "FinalRecordLookGenerated1758868986421";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "is_final_look_generated" boolean DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "is_final_look_generated"`,
		);
	}
}
