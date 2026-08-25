import { MigrationInterface, QueryRunner } from "typeorm";

export class Checkonfeedback1781287944596 implements MigrationInterface {
	name = "Checkonfeedback1781287944596";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."feedbacks" DROP CONSTRAINT "CHK_65f22806a6b35e9fec1cb23485"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."feedbacks" ADD CONSTRAINT "CHK_1cd3c01631e4ba35dbde909f33" CHECK ("grade" >= 1 AND "grade" <= 10)`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."feedbacks" DROP CONSTRAINT "CHK_1cd3c01631e4ba35dbde909f33"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."feedbacks" ADD CONSTRAINT "CHK_65f22806a6b35e9fec1cb23485" CHECK (((grade >= 1) AND (grade <= 5)))`,
		);
	}
}
