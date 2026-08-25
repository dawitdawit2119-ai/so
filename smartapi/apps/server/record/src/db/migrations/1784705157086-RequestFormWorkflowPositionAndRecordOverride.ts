import { MigrationInterface, QueryRunner } from "typeorm";

export class RequestFormWorkflowPositionAndRecordOverride1784705157086
	implements MigrationInterface
{
	name = "RequestFormWorkflowPositionAndRecordOverride1784705157086";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_definitions" ADD COLUMN IF NOT EXISTS "record_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_definitions" ADD COLUMN IF NOT EXISTS "source_definition_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_definitions" ADD CONSTRAINT "FK_workflow_definitions_record" FOREIGN KEY ("record_id") REFERENCES "record"."records"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_definitions" ADD CONSTRAINT "FK_workflow_definitions_source" FOREIGN KEY ("source_definition_id") REFERENCES "record"."workflow_definitions"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
		);

		await queryRunner.query(
			`ALTER TABLE "record"."workflow_definitions" DROP CONSTRAINT IF EXISTS "UQ_workflow_definitions_unit_request_type"`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "UQ_workflow_definitions_unit_request_type_global" ON "record"."workflow_definitions" ("unit_id", "request_type_key") WHERE "record_id" IS NULL`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "UQ_workflow_definitions_record_id" ON "record"."workflow_definitions" ("record_id") WHERE "record_id" IS NOT NULL`,
		);

		await queryRunner.query(
			`ALTER TABLE "record"."workflow_step_definitions" ADD COLUMN IF NOT EXISTS "position_id" uuid`,
		);
		await queryRunner.query(
			`
			UPDATE "record"."workflow_step_definitions" ws
			SET "position_id" = sub.position_id
			FROM (
				SELECT ws2.id AS step_id,
					(
						SELECT p.id
						FROM "iam"."positions" p
						INNER JOIN "iam"."position_types" pt ON pt.id = p.position_type_id
						INNER JOIN "record"."workflow_definitions" wd ON wd.id = ws2.workflow_definition_id
						WHERE p.unit_id = wd.unit_id
							AND pt.key = ws2.position_type_key
						ORDER BY p.created_at ASC
						LIMIT 1
					) AS position_id
				FROM "record"."workflow_step_definitions" ws2
			) sub
			WHERE ws.id = sub.step_id
				AND sub.position_id IS NOT NULL
			`,
		);
		await queryRunner.query(
			`DELETE FROM "record"."workflow_step_definitions" WHERE "position_id" IS NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_step_definitions" ALTER COLUMN "position_id" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_step_definitions" DROP COLUMN "position_type_key"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_step_definitions" ADD CONSTRAINT "FK_workflow_step_definitions_position" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
		);

		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD COLUMN IF NOT EXISTS "base_workflow_definition_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD CONSTRAINT "FK_records_base_workflow_definition" FOREIGN KEY ("base_workflow_definition_id") REFERENCES "record"."workflow_definitions"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP CONSTRAINT "FK_records_base_workflow_definition"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "base_workflow_definition_id"`,
		);

		await queryRunner.query(
			`ALTER TABLE "record"."workflow_step_definitions" DROP CONSTRAINT "FK_workflow_step_definitions_position"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_step_definitions" ADD "position_type_key" character varying`,
		);
		await queryRunner.query(
			`
			UPDATE "record"."workflow_step_definitions" ws
			SET "position_type_key" = pt.key
			FROM "iam"."positions" p
			INNER JOIN "iam"."position_types" pt ON pt.id = p.position_type_id
			WHERE p.id = ws.position_id
			`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_step_definitions" ALTER COLUMN "position_type_key" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_step_definitions" DROP COLUMN "position_id"`,
		);

		await queryRunner.query(
			`DROP INDEX "record"."UQ_workflow_definitions_record_id"`,
		);
		await queryRunner.query(
			`DROP INDEX "record"."UQ_workflow_definitions_unit_request_type_global"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_definitions" ADD CONSTRAINT "UQ_workflow_definitions_unit_request_type" UNIQUE ("unit_id", "request_type_key")`,
		);

		await queryRunner.query(
			`ALTER TABLE "record"."workflow_definitions" DROP CONSTRAINT "FK_workflow_definitions_source"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_definitions" DROP CONSTRAINT "FK_workflow_definitions_record"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_definitions" DROP COLUMN "source_definition_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_definitions" DROP COLUMN "record_id"`,
		);
	}
}
