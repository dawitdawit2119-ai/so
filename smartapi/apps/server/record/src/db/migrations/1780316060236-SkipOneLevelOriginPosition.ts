import { MigrationInterface, QueryRunner } from "typeorm";

export class SkipOneLevelOriginPosition1780316060236
	implements MigrationInterface
{
	name = "SkipOneLevelOriginPosition1780316060236";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" ADD "record_tag_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" ADD CONSTRAINT "FK_feeb69e650848a277c8e8596801" FOREIGN KEY ("record_tag_id") REFERENCES "record"."record_tags"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" DROP CONSTRAINT "FK_feeb69e650848a277c8e8596801"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" DROP COLUMN "record_tag_id"`,
		);
	}
}
