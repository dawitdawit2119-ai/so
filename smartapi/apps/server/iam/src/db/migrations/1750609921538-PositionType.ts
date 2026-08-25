import { MigrationInterface, QueryRunner } from "typeorm";

export class PositionType1750609921538 implements MigrationInterface {
	name = "PositionType1750609921538";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" DROP CONSTRAINT "FK_cfbf55e26855320449bfd71f5ee"`,
		);
		await queryRunner.query(
			`CREATE TABLE "iam"."position_types" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, CONSTRAINT "PK_ed3668ff784994d5bd837b4d88d" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "iam"."position_type_permissions" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "position_type_id" uuid NOT NULL, "permission_id" uuid NOT NULL, "positionTypeId" uuid, "permissionId" uuid, CONSTRAINT "PK_d0a20813e601ca5c9c89e3606e4" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" ADD "position_type_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_permissions" ADD CONSTRAINT "FK_417d6a43d796f72250910cf19a2" FOREIGN KEY ("positionTypeId") REFERENCES "iam"."position_types"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_permissions" ADD CONSTRAINT "FK_89a8d2297d98ea2e80a8bd7011f" FOREIGN KEY ("permissionId") REFERENCES "iam"."permissions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" ADD CONSTRAINT "FK_cfbf55e26855320449bfd71f5ee" FOREIGN KEY ("project_id") REFERENCES "iam"."projects"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" ADD CONSTRAINT "FK_71f39c482e262f1dc0dfe60d693" FOREIGN KEY ("position_type_id") REFERENCES "iam"."position_types"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" DROP CONSTRAINT "FK_71f39c482e262f1dc0dfe60d693"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" DROP CONSTRAINT "FK_cfbf55e26855320449bfd71f5ee"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_permissions" DROP CONSTRAINT "FK_89a8d2297d98ea2e80a8bd7011f"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_permissions" DROP CONSTRAINT "FK_417d6a43d796f72250910cf19a2"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" DROP COLUMN "position_type_id"`,
		);
		await queryRunner.query(`DROP TABLE "iam"."position_type_permissions"`);
		await queryRunner.query(`DROP TABLE "iam"."position_types"`);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" ADD CONSTRAINT "FK_cfbf55e26855320449bfd71f5ee" FOREIGN KEY ("project_id") REFERENCES "iam"."projects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}
}
