import { MigrationInterface, QueryRunner } from "typeorm";

export class WithOwnStamp1761758968046 implements MigrationInterface {
	name = "WithOwnStamp1761758968046";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "with_own_stamp" boolean`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "with_own_stamp"`,
		);
	}
}
