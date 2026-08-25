import { MigrationInterface, QueryRunner } from "typeorm";

export class SoftDeletOrganizaitons1778909429186 implements MigrationInterface {
	name = "SoftDeletOrganizaitons1778909429186";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."units" ADD "deleted_at" TIMESTAMP`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organizations" ADD "deleted_at" TIMESTAMP`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" ADD "deleted_at" TIMESTAMP`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" DROP COLUMN "deleted_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organizations" DROP COLUMN "deleted_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."units" DROP COLUMN "deleted_at"`,
		);
	}
}
