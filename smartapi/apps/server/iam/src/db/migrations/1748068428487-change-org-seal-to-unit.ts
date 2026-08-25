import { MigrationInterface, QueryRunner } from "typeorm";

export class ChangeOrgSealToUnit1748068428487 implements MigrationInterface {
	name = "ChangeOrgSealToUnit1748068428487";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "iam"."seals" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "fileInfo" jsonb NOT NULL, "uploadedSuccessfully" boolean NOT NULL DEFAULT false, "isCurrent" boolean NOT NULL DEFAULT false, "name" jsonb NOT NULL, "unit_id" uuid, CONSTRAINT "PK_1deb9b3472b2f3b2b41173a2cad" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."seals" ADD CONSTRAINT "FK_1b453d55ca360b2608eebb86ea0" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."seals" DROP CONSTRAINT "FK_1b453d55ca360b2608eebb86ea0"`,
		);
		await queryRunner.query(`DROP TABLE "iam"."seals"`);
	}
}
