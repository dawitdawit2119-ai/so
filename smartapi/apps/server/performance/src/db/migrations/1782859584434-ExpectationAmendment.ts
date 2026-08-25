import { MigrationInterface, QueryRunner } from "typeorm";

export class ExpectationAmendment1782859584434 implements MigrationInterface {
	name = "ExpectationAmendment1782859584434";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
			CREATE TABLE IF NOT EXISTS "performance"."expectation_amendment" (
				"created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
				"updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(),
				"amharic_created_at" character varying,
				"amharic_updated_at" character varying,
				"created_by_id" uuid,
				"updated_by_id" uuid,
				"id" uuid NOT NULL DEFAULT uuid_generate_v4(),
				"expectation_id" uuid NOT NULL,
				"employee_position_id" uuid NOT NULL,
				"reason" text NOT NULL,
				"status" character varying NOT NULL DEFAULT 'pending',
				"expires_at" TIMESTAMP WITH TIME ZONE,
				"reviewed_by_id" uuid,
				"reviewed_at" TIMESTAMP WITH TIME ZONE,
				"rejection_remark" text,
				CONSTRAINT "PK_expectation_amendment" PRIMARY KEY ("id")
			)
		`);

		await queryRunner.query(
			`CREATE INDEX IF NOT EXISTS "IDX_expectation_amendment_expectation_id"
			 ON "performance"."expectation_amendment" ("expectation_id")`,
		);
		await queryRunner.query(
			`CREATE INDEX IF NOT EXISTS "IDX_expectation_amendment_employee_position_id"
			 ON "performance"."expectation_amendment" ("employee_position_id")`,
		);
		await queryRunner.query(
			`CREATE INDEX IF NOT EXISTS "IDX_expectation_amendment_status"
			 ON "performance"."expectation_amendment" ("status")`,
		);

		await queryRunner.query(
			`ALTER TABLE "performance"."expectation_amendment"
			 ADD CONSTRAINT "FK_expectation_amendment_expectation"
			 FOREIGN KEY ("expectation_id")
			 REFERENCES "performance"."expectation"("id")
			 ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation_amendment"
			 ADD CONSTRAINT "FK_expectation_amendment_employee_position"
			 FOREIGN KEY ("employee_position_id")
			 REFERENCES "iam"."employee_positions"("id")
			 ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation_amendment"
			 ADD CONSTRAINT "FK_expectation_amendment_reviewed_by"
			 FOREIGN KEY ("reviewed_by_id")
			 REFERENCES "iam"."employee_positions"("id")
			 ON DELETE SET NULL ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation_amendment"
			 ADD CONSTRAINT "FK_expectation_amendment_created_by"
			 FOREIGN KEY ("created_by_id")
			 REFERENCES "iam"."employee_positions"("id")
			 ON DELETE SET NULL ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation_amendment"
			 ADD CONSTRAINT "FK_expectation_amendment_updated_by"
			 FOREIGN KEY ("updated_by_id")
			 REFERENCES "iam"."employee_positions"("id")
			 ON DELETE SET NULL ON UPDATE NO ACTION`,
		);

		await queryRunner.query(
			`ALTER TABLE "performance"."expectation"
			 ADD COLUMN IF NOT EXISTS "amendment_status" character varying NOT NULL DEFAULT 'none'`,
		);

		await queryRunner.query(
			`ALTER TABLE "performance"."achievement"
			 ADD COLUMN IF NOT EXISTS "amendment_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement"
			 ADD CONSTRAINT "FK_achievement_amendment"
			 FOREIGN KEY ("amendment_id")
			 REFERENCES "performance"."expectation_amendment"("id")
			 ON DELETE SET NULL ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" DROP CONSTRAINT IF EXISTS "FK_achievement_amendment"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" DROP COLUMN IF EXISTS "amendment_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" DROP COLUMN IF EXISTS "amendment_status"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation_amendment" DROP CONSTRAINT IF EXISTS "FK_expectation_amendment_updated_by"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation_amendment" DROP CONSTRAINT IF EXISTS "FK_expectation_amendment_created_by"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation_amendment" DROP CONSTRAINT IF EXISTS "FK_expectation_amendment_reviewed_by"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation_amendment" DROP CONSTRAINT IF EXISTS "FK_expectation_amendment_employee_position"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation_amendment" DROP CONSTRAINT IF EXISTS "FK_expectation_amendment_expectation"`,
		);
		await queryRunner.query(
			`DROP TABLE IF EXISTS "performance"."expectation_amendment"`,
		);
	}
}
