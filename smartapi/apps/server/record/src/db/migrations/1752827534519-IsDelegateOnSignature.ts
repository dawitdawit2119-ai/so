import { MigrationInterface, QueryRunner } from "typeorm";

export class IsDelegateOnSignature1752827534519 implements MigrationInterface {
	name = "IsDelegateOnSignature1752827534519";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_suffixes" ADD "isForCC" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" ADD "isForCC" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" DROP COLUMN "isForCC"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_suffixes" DROP COLUMN "isForCC"`,
		);
	}
}
