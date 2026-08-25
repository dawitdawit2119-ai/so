import { MigrationInterface, QueryRunner } from "typeorm";

export class Init1748074646321 implements MigrationInterface {
	name = "Init1748074646321";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE IF NOT EXISTS "record"."workflow_instance" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "record_id" character varying NOT NULL, CONSTRAINT "PK_bdf986d25e1c38da3ec565cdefc" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "record"."record_statuses" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "status" integer NOT NULL, "key" character varying NOT NULL, "name" jsonb NOT NULL, "description" jsonb, CONSTRAINT "PK_049920cf7a6582374696e49f28e" PRIMARY KEY ("key"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "record"."record_collaborators" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "sign_status" character varying NOT NULL, "signed_at" TIMESTAMP WITH TIME ZONE, "record_id" uuid NOT NULL, "employeeId" uuid NOT NULL, "employee_id" uuid NOT NULL, CONSTRAINT "PK_229baa875c5d7e4ad40b74a1df7" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "record"."record_types" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "key" character varying NOT NULL, "name" jsonb NOT NULL, "description" jsonb, CONSTRAINT "PK_86c4e4d0398eaea34bb6b4f9b37" PRIMARY KEY ("key"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "record"."record_contents" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "html" text NOT NULL, "to" text array NOT NULL, "from" text array NOT NULL, "subject" text NOT NULL, "body" text NOT NULL, "cc" text array NOT NULL, "record_id" uuid NOT NULL, CONSTRAINT "PK_6055d29eebd593b44bd461f5ad2" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "record"."records" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "fileInfo" jsonb, "reference_number" character varying NOT NULL, "initiator_id" uuid NOT NULL, "record_type" character varying NOT NULL, "status" character varying NOT NULL, CONSTRAINT "PK_188149422ee2454660abf1d5ee5" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" ADD CONSTRAINT "FK_b3407cedf8d068b178a03dfbbda" FOREIGN KEY ("record_id") REFERENCES "record"."records"("id") ON DELETE NO ACTION ON UPDATE CASCADE`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" ADD CONSTRAINT "FK_bb14739ba766d8e6a1ab6a60541" FOREIGN KEY ("employee_id") REFERENCES "iam"."employees"("id") ON DELETE NO ACTION ON UPDATE CASCADE`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD CONSTRAINT "FK_57a9d3f37cbe53329e6d350c515" FOREIGN KEY ("record_id") REFERENCES "record"."records"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD CONSTRAINT "FK_771a858c019dceeed4e410e4629" FOREIGN KEY ("status") REFERENCES "record"."record_statuses"("key") ON DELETE NO ACTION ON UPDATE CASCADE`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD CONSTRAINT "FK_368a8438202f8221cccc7f0f300" FOREIGN KEY ("initiator_id") REFERENCES "iam"."employees"("id") ON DELETE NO ACTION ON UPDATE CASCADE`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD CONSTRAINT "FK_f7e4ab5cfa7bcea09d5513f4c42" FOREIGN KEY ("record_type") REFERENCES "record"."record_types"("key") ON DELETE NO ACTION ON UPDATE CASCADE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP CONSTRAINT "FK_f7e4ab5cfa7bcea09d5513f4c42"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP CONSTRAINT "FK_368a8438202f8221cccc7f0f300"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP CONSTRAINT "FK_771a858c019dceeed4e410e4629"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP CONSTRAINT "FK_57a9d3f37cbe53329e6d350c515"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" DROP CONSTRAINT "FK_bb14739ba766d8e6a1ab6a60541"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" DROP CONSTRAINT "FK_b3407cedf8d068b178a03dfbbda"`,
		);
		await queryRunner.query(`DROP TABLE "record"."records"`);
		await queryRunner.query(`DROP TABLE "record"."record_contents"`);
		await queryRunner.query(`DROP TABLE "record"."record_types"`);
		await queryRunner.query(`DROP TABLE "record"."record_collaborators"`);
		await queryRunner.query(`DROP TABLE "record"."record_statuses"`);
		await queryRunner.query(`DROP TABLE "record"."workflow_instance"`);
	}
}
