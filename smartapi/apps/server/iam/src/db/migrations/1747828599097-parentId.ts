import { MigrationInterface, QueryRunner } from "typeorm";

export class ParentId1747828599097 implements MigrationInterface {
	name = "ParentId1747828599097";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."organizations" ADD "parent_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organizations" ADD CONSTRAINT "FK_f3a7c9411eaa5f9cbc5363de331" FOREIGN KEY ("parent_id") REFERENCES "iam"."organizations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."organizations" DROP CONSTRAINT "FK_f3a7c9411eaa5f9cbc5363de331"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organizations" DROP COLUMN "parent_id"`,
		);
	}
}
