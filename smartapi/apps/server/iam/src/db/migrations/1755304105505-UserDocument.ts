import { MigrationInterface, QueryRunner } from "typeorm";

export class UserDocument1755304105505 implements MigrationInterface {
	name = "UserDocument1755304105505";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "iam"."documentary_requirements" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" jsonb NOT NULL, "description" jsonb, "is_active" boolean NOT NULL DEFAULT true, "is_optional" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_0132181449db184e9c2bebdbb0e" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "iam"."user_documents" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "document_id" uuid NOT NULL, "status" character varying NOT NULL DEFAULT 'pending', "fileInfo" jsonb NOT NULL, CONSTRAINT "PK_cea43819156528b63504c4afd4b" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_documents" ADD CONSTRAINT "FK_aa4b82a9943c65b5f622a6925b2" FOREIGN KEY ("user_id") REFERENCES "iam"."users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_documents" ADD CONSTRAINT "FK_7be233cb53d65d6dff4680c14bc" FOREIGN KEY ("document_id") REFERENCES "iam"."documentary_requirements"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."user_documents" DROP CONSTRAINT "FK_7be233cb53d65d6dff4680c14bc"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_documents" DROP CONSTRAINT "FK_aa4b82a9943c65b5f622a6925b2"`,
		);
		await queryRunner.query(`DROP TABLE "iam"."user_documents"`);
		await queryRunner.query(`DROP TABLE "iam"."documentary_requirements"`);
	}
}
