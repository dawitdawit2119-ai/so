import { MigrationInterface, QueryRunner } from "typeorm";

export class DocumentType1755590421634 implements MigrationInterface {
	name = "DocumentType1755590421634";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."documentary_requirements" ADD "type" character varying NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_documents" ADD "approved_at" TIMESTAMP`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_documents" ADD "locale_approved_at" jsonb`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_documents" ADD "approved_by_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_documents" ADD "approved_by" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."users" ADD "approved_by_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."users" ADD "approved_at" TIMESTAMP WITH TIME ZONE`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."users" ADD "locale_approved_at" jsonb`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_documents" ADD CONSTRAINT "FK_47bcd81354c71e34b9c0a06696f" FOREIGN KEY ("approved_by") REFERENCES "iam"."users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."users" ADD CONSTRAINT "FK_4e589ae9e8fde5a605d1064dfe9" FOREIGN KEY ("approved_by_id") REFERENCES "iam"."users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."users" DROP CONSTRAINT "FK_4e589ae9e8fde5a605d1064dfe9"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_documents" DROP CONSTRAINT "FK_47bcd81354c71e34b9c0a06696f"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."users" DROP COLUMN "locale_approved_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."users" DROP COLUMN "approved_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."users" DROP COLUMN "approved_by_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_documents" DROP COLUMN "approved_by"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_documents" DROP COLUMN "approved_by_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_documents" DROP COLUMN "locale_approved_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_documents" DROP COLUMN "approved_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."documentary_requirements" DROP COLUMN "type"`,
		);
	}
}
