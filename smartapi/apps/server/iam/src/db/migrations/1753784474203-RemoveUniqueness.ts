import { MigrationInterface, QueryRunner } from "typeorm";

export class RemoveUniqueness1753784474203 implements MigrationInterface {
	name = "RemoveUniqueness1753784474203";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."users" DROP CONSTRAINT "UQ_17d1817f241f10a3dbafb169fd2"`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."users" ADD CONSTRAINT "UQ_17d1817f241f10a3dbafb169fd2" UNIQUE ("phone_number")`,
		);
	}
}
