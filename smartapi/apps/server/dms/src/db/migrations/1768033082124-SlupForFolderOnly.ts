import { MigrationInterface, QueryRunner } from "typeorm";

export class SlupForFolderOnly1768033082124 implements MigrationInterface {
	name = "SlupForFolderOnly1768033082124";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."folders" DROP CONSTRAINT "UQ_163adfca2a83d2a0d81d48d4e69"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" DROP CONSTRAINT "UQ_f66863753fec1d1ee6d1aa389dd"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."folders" ADD CONSTRAINT "UQ_4e3553d6aeed2648bd4c0fb70ed" UNIQUE ("slug", "parent_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" ADD CONSTRAINT "UQ_5ccb3f38533edf375ab4da16d74" UNIQUE ("slug", "folder_id")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" DROP CONSTRAINT "UQ_5ccb3f38533edf375ab4da16d74"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."folders" DROP CONSTRAINT "UQ_4e3553d6aeed2648bd4c0fb70ed"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" ADD CONSTRAINT "UQ_f66863753fec1d1ee6d1aa389dd" UNIQUE ("slug", "organization_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."folders" ADD CONSTRAINT "UQ_163adfca2a83d2a0d81d48d4e69" UNIQUE ("slug", "organization_id")`,
		);
	}
}
