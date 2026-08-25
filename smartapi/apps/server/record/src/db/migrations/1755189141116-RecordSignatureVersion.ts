import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordSignatureVersion1755189141116 implements MigrationInterface {
	name = "RecordSignatureVersion1755189141116";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" ADD "version" integer NOT NULL DEFAULT '1'`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_stamps" ADD "version" integer NOT NULL DEFAULT '1'`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_stamps" DROP COLUMN "version"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" DROP COLUMN "version"`,
		);
	}
}
