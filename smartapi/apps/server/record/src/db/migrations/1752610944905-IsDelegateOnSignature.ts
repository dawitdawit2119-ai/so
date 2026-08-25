import { MigrationInterface, QueryRunner } from "typeorm";

export class IsDelegateOnSignature1752610944905 implements MigrationInterface {
	name = "IsDelegateOnSignature1752610944905";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_stamps" ADD "is_delegate" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" ADD "is_delegate" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" DROP COLUMN "is_delegate"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_stamps" DROP COLUMN "is_delegate"`,
		);
	}
}
