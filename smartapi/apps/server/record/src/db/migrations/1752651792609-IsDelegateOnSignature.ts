import { MigrationInterface, QueryRunner } from "typeorm";

export class IsDelegateOnSignature1752651792609 implements MigrationInterface {
	name = "IsDelegateOnSignature1752651792609";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "isWithTeamSignature" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "isWithTeamSignature"`,
		);
	}
}
