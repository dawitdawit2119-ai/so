import { MigrationInterface, QueryRunner } from "typeorm";

export class AmharicCreatedAtOnIncomingInstance1754477219161
	implements MigrationInterface
{
	name = "AmharicCreatedAtOnIncomingInstance1754477219161";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD "amharic_created_at" text`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP COLUMN "amharic_created_at"`,
		);
	}
}
