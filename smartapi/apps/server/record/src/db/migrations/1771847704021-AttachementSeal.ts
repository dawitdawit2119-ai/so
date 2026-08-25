import { MigrationInterface, QueryRunner } from "typeorm";

export class AttachementSeal1771847704021 implements MigrationInterface {
	name = "AttachementSeal1771847704021";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD "attachment_seal_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD CONSTRAINT "FK_ba38ada3863b5bfbfcf92216a70" FOREIGN KEY ("attachment_seal_id") REFERENCES "iam"."seals"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP CONSTRAINT "FK_ba38ada3863b5bfbfcf92216a70"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP COLUMN "attachment_seal_id"`,
		);
	}
}
