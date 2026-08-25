import { MigrationInterface, QueryRunner } from "typeorm";

export class IsRecordSecured1755183654147 implements MigrationInterface {
	name = "IsRecordSecured1755183654147";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "is_secured" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "is_secured"`,
		);
	}
}
