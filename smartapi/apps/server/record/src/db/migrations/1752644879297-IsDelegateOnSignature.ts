import { MigrationInterface, QueryRunner } from "typeorm";

export class IsDelegateOnSignature1752644879297 implements MigrationInterface {
	name = "IsDelegateOnSignature1752644879297";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" ADD "position_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" ADD CONSTRAINT "FK_6bd4ccde0ca64a2102add4e3fac" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" DROP CONSTRAINT "FK_6bd4ccde0ca64a2102add4e3fac"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" DROP COLUMN "position_id"`,
		);
	}
}
