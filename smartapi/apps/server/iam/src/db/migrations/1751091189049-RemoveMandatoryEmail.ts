import { MigrationInterface, QueryRunner } from "typeorm";

export class RemoveMandatoryEmail1751091189049 implements MigrationInterface {
	name = "RemoveMandatoryEmail1751091189049";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."users" ALTER COLUMN "email" DROP NOT NULL`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."users" ALTER COLUMN "email" SET NOT NULL`,
		);
	}
}
