import { MigrationInterface, QueryRunner } from "typeorm";

export class PlanTeam1765199508460 implements MigrationInterface {
	name = "PlanTeam1765199508460";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "performance"."plan_team_members" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "plan_team_id" uuid NOT NULL, "employee_position_id" uuid NOT NULL, "isActive" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_239ed4b110a9af0bab9486ffd14" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "performance"."plan_teams" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "description" jsonb, "team_leader_id" uuid NOT NULL, "position_id" uuid NOT NULL, CONSTRAINT "PK_fa58cb92f23f37549b2ccc0c415" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "plan_for" character varying NOT NULL DEFAULT 'position'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "plan_team_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "approved_date" TIMESTAMP WITH TIME ZONE`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "amharic_approved_date" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "approved_by_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP CONSTRAINT "FK_f7f0bda1935c5bc88afacc7c614"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ALTER COLUMN "position_id" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plan_team_members" ADD CONSTRAINT "FK_a6025e3433fd3539ad9bea04775" FOREIGN KEY ("plan_team_id") REFERENCES "performance"."plan_teams"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plan_team_members" ADD CONSTRAINT "FK_f20d62ae19978cabcff483dc63b" FOREIGN KEY ("employee_position_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plan_teams" ADD CONSTRAINT "FK_68c0c531a8606b3809d880eee54" FOREIGN KEY ("team_leader_id") REFERENCES "iam"."employee_positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plan_teams" ADD CONSTRAINT "FK_35958c051874a446795ba02f179" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD CONSTRAINT "FK_f7f0bda1935c5bc88afacc7c614" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD CONSTRAINT "FK_3481bf45e8bac1ba9d5ed80b90b" FOREIGN KEY ("plan_team_id") REFERENCES "performance"."plan_teams"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD CONSTRAINT "FK_3c5712afc55792a9ea32c8d8836" FOREIGN KEY ("approved_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP CONSTRAINT "FK_3c5712afc55792a9ea32c8d8836"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP CONSTRAINT "FK_3481bf45e8bac1ba9d5ed80b90b"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP CONSTRAINT "FK_f7f0bda1935c5bc88afacc7c614"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plan_teams" DROP CONSTRAINT "FK_35958c051874a446795ba02f179"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plan_teams" DROP CONSTRAINT "FK_68c0c531a8606b3809d880eee54"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plan_team_members" DROP CONSTRAINT "FK_f20d62ae19978cabcff483dc63b"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plan_team_members" DROP CONSTRAINT "FK_a6025e3433fd3539ad9bea04775"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ALTER COLUMN "position_id" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD CONSTRAINT "FK_f7f0bda1935c5bc88afacc7c614" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "approved_by_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "amharic_approved_date"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "approved_date"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "plan_team_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "plan_for"`,
		);
		await queryRunner.query(`DROP TABLE "performance"."plan_teams"`);
		await queryRunner.query(`DROP TABLE "performance"."plan_team_members"`);
	}
}
