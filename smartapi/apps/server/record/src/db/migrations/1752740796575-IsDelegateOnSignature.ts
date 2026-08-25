import { MigrationInterface, QueryRunner } from "typeorm";

export class IsDelegateOnSignature1752740796575 implements MigrationInterface {
	name = "IsDelegateOnSignature1752740796575";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_suffixes" ADD "unitId" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_suffixes" ADD "record_type" character varying NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" ADD "unitId" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" ADD "record_type" character varying NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_suffixes" ADD CONSTRAINT "FK_fabf20e89c08fdab98868c59af1" FOREIGN KEY ("unitId") REFERENCES "iam"."units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_suffixes" ADD CONSTRAINT "fk_record_type_suffix" FOREIGN KEY ("record_type") REFERENCES "record"."record_types"("key") ON DELETE NO ACTION ON UPDATE CASCADE`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" ADD CONSTRAINT "FK_94ec3e73f1ec18fd3837225311e" FOREIGN KEY ("unitId") REFERENCES "iam"."units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" ADD CONSTRAINT "fk_record_type_prefix" FOREIGN KEY ("record_type") REFERENCES "record"."record_types"("key") ON DELETE NO ACTION ON UPDATE CASCADE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" DROP CONSTRAINT "fk_record_type_prefix"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" DROP CONSTRAINT "FK_94ec3e73f1ec18fd3837225311e"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_suffixes" DROP CONSTRAINT "fk_record_type_suffix"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_suffixes" DROP CONSTRAINT "FK_fabf20e89c08fdab98868c59af1"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" DROP COLUMN "record_type"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_prefixes" DROP COLUMN "unitId"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_suffixes" DROP COLUMN "record_type"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_suffixes" DROP COLUMN "unitId"`,
		);
	}
}
