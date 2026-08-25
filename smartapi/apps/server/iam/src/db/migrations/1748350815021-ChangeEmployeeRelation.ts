import { MigrationInterface, QueryRunner } from "typeorm";

export class ChangeEmployeeRelation1748350815021 implements MigrationInterface {
	name = "ChangeEmployeeRelation1748350815021";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" DROP CONSTRAINT "FK_2d83c53c3e553a48dadb9722e38"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" DROP CONSTRAINT "REL_2d83c53c3e553a48dadb9722e3"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" ADD CONSTRAINT "FK_2d83c53c3e553a48dadb9722e38" FOREIGN KEY ("user_id") REFERENCES "iam"."users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" DROP CONSTRAINT "FK_2d83c53c3e553a48dadb9722e38"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" ADD CONSTRAINT "REL_2d83c53c3e553a48dadb9722e3" UNIQUE ("user_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" ADD CONSTRAINT "FK_2d83c53c3e553a48dadb9722e38" FOREIGN KEY ("user_id") REFERENCES "iam"."users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}
}
