import { MigrationInterface, QueryRunner } from "typeorm";

export class PrefixAndSuffix1752475870304 implements MigrationInterface {
	name = "PrefixAndSuffix1752475870304";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_suffixes" DROP COLUMN "name"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_suffixes" ADD "name" jsonb NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" DROP COLUMN "name"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" ADD "name" jsonb NOT NULL`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" DROP COLUMN "name"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" ADD "name" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_suffixes" DROP COLUMN "name"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_suffixes" ADD "name" uuid NOT NULL`,
		);
	}
}
