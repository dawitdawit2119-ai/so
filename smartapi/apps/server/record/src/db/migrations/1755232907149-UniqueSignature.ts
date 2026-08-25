import { MigrationInterface, QueryRunner } from "typeorm";

export class UniqueSignature1755232907149 implements MigrationInterface {
	name = "UniqueSignature1755232907149";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" ADD CONSTRAINT "UQ_660ab0944971464fb8827649dcc" UNIQUE ("signature_id", "record_content_id", "version")`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_stamps" ADD CONSTRAINT "UQ_8e79b34e1a010bd36e0940da58c" UNIQUE ("stamp_id", "record_content_id", "version")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_stamps" DROP CONSTRAINT "UQ_8e79b34e1a010bd36e0940da58c"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" DROP CONSTRAINT "UQ_660ab0944971464fb8827649dcc"`,
		);
	}
}
