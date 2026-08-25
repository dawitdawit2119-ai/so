import { MigrationInterface, QueryRunner } from "typeorm";

export class HeaderPositionRelation1779831107820 implements MigrationInterface {
	name = "HeaderPositionRelation1779831107820";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."headers" ADD "position_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."footers" ADD "position_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."headers" ADD CONSTRAINT "FK_160f8ffaa62853233c2ac01130e" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."footers" ADD CONSTRAINT "FK_4b5b85de6812eeb0974209185a3" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."footers" DROP CONSTRAINT "FK_4b5b85de6812eeb0974209185a3"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."headers" DROP CONSTRAINT "FK_160f8ffaa62853233c2ac01130e"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."footers" DROP COLUMN "position_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."headers" DROP COLUMN "position_id"`,
		);
	}
}
