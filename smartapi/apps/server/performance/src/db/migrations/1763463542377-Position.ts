import { MigrationInterface, QueryRunner } from "typeorm";

export class Position1763463542377 implements MigrationInterface {
	name = "Position1763463542377";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP CONSTRAINT "FK_f7f0bda1935c5bc88afacc7c614"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD CONSTRAINT "FK_f7f0bda1935c5bc88afacc7c614" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP CONSTRAINT "FK_f7f0bda1935c5bc88afacc7c614"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD CONSTRAINT "FK_f7f0bda1935c5bc88afacc7c614" FOREIGN KEY ("position_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}
}
