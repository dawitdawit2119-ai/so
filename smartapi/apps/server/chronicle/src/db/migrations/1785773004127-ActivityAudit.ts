import { MigrationInterface, QueryRunner } from "typeorm";

export class ActivityAudit1785773004127 implements MigrationInterface {
	name = "ActivityAudit1785773004127";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
			CREATE TABLE "audit"."activity_audits" (
				"id" uuid NOT NULL DEFAULT uuid_generate_v4(),
				"created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
				"event_timestamp" TIMESTAMP WITH TIME ZONE NOT NULL,
				"event_type" character varying NOT NULL,
				"object_type" character varying NOT NULL,
				"object_id" text,
				"outcome" character varying NOT NULL DEFAULT 'Success',
				"remark" text,
				"application" character varying NOT NULL,
				"module" character varying NOT NULL,
				"request_id" uuid,
				"user_id" uuid,
				"organization_id" uuid,
				"tenant_id" uuid,
				"user" jsonb,
				"payload" jsonb,
				"metadata" jsonb,
				CONSTRAINT "PK_activity_audits_id" PRIMARY KEY ("id")
			)
		`);
		await queryRunner.query(`
			CREATE INDEX "IDX_activity_audits_object_type_id" ON "audit"."activity_audits" ("object_type", "object_id")
		`);
		await queryRunner.query(`
			CREATE INDEX "IDX_activity_audits_user_id_created" ON "audit"."activity_audits" ("user_id", "created_at") WHERE "outcome" = 'Success'
		`);
		await queryRunner.query(`
			CREATE INDEX "IDX_activity_audits_event_type_created" ON "audit"."activity_audits" ("event_type", "created_at")
		`);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`DROP INDEX IF EXISTS "audit"."IDX_activity_audits_event_type_created"`,
		);
		await queryRunner.query(
			`DROP INDEX IF EXISTS "audit"."IDX_activity_audits_user_id_created"`,
		);
		await queryRunner.query(
			`DROP INDEX IF EXISTS "audit"."IDX_activity_audits_object_type_id"`,
		);
		await queryRunner.query(`DROP TABLE IF EXISTS "audit"."activity_audits"`);
	}
}
