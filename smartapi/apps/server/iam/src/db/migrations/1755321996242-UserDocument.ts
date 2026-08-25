import { MigrationInterface, QueryRunner } from "typeorm";

export class UserDocument1755321996242 implements MigrationInterface {
	name = "UserDocument1755321996242";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."documentary_requirements" ADD "key" character varying NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."documentary_requirements" ADD "order" integer NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."documentary_requirements" ADD CONSTRAINT "UQ_cbace32686d13674b9d4c244d97" UNIQUE ("key")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."documentary_requirements" DROP CONSTRAINT "UQ_cbace32686d13674b9d4c244d97"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."documentary_requirements" DROP COLUMN "order"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."documentary_requirements" DROP COLUMN "key"`,
		);
	}
}
