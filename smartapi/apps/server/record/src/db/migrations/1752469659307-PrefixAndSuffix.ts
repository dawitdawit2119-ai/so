import { MigrationInterface, QueryRunner } from "typeorm";

export class PrefixAndSuffix1752469659307 implements MigrationInterface {
	name = "PrefixAndSuffix1752469659307";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "record"."record_suffixes" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" uuid NOT NULL, CONSTRAINT "PK_d434f814c0b5b40b318173a1b3e" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "record"."record_prefixes" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" uuid NOT NULL, CONSTRAINT "PK_62f046af4a4cec8135d56c1a419" PRIMARY KEY ("id"))`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`DROP TABLE "record"."record_prefixes"`);
		await queryRunner.query(`DROP TABLE "record"."record_suffixes"`);
	}
}
