import { MigrationInterface, QueryRunner } from "typeorm";

export class QueueGroup1764229082610 implements MigrationInterface {
	name = "QueueGroup1764229082610";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" ADD "parent_employee_plan_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" ADD CONSTRAINT "FK_8a815a98e0778d719c4d4e8fd7a" FOREIGN KEY ("parent_employee_plan_id") REFERENCES "performance"."employee_plans"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" ADD "month" integer`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" ADD CONSTRAINT "UQ_66f31e33a2b8d1eff1de61b0795" UNIQUE ("employee_position_id", "service_id", "plan_id", "parent_employee_plan_id", "year", "month", "week", "timeframe")`,
		);
		await queryRunner.query(
			`CREATE TABLE "performance"."queue_groups" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "date" date NOT NULL, "unit_id" uuid NOT NULL, "customer_name" jsonb, "customer_phone" character varying, CONSTRAINT "UQ_615f88f6ceecdf8dcab2fcdbcb0" UNIQUE ("date", "unit_id"), CONSTRAINT "PK_2b9d3269606f1674677852a212a" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" DROP COLUMN "customer_name"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" DROP COLUMN "customer_phone"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" ADD "queue_group_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queue_groups" ADD CONSTRAINT "FK_792b36e72ce120759664e31bc13" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" ADD CONSTRAINT "FK_2fc94db6a99b9db49520d4a58fd" FOREIGN KEY ("queue_group_id") REFERENCES "performance"."queue_groups"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" ADD "parent_service_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" ADD CONSTRAINT "FK_e461db34d6e4d5ddfd90ec228f6" FOREIGN KEY ("parent_service_id") REFERENCES "performance"."services"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" ADD "status" character varying NOT NULL DEFAULT 'queued'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queue_groups" DROP CONSTRAINT "UQ_615f88f6ceecdf8dcab2fcdbcb0"`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" DROP CONSTRAINT "FK_8a815a98e0778d719c4d4e8fd7a"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" DROP COLUMN "parent_employee_plan_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" DROP COLUMN "month"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" DROP CONSTRAINT "UQ_66f31e33a2b8d1eff1de61b0795"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" DROP CONSTRAINT "FK_2fc94db6a99b9db49520d4a58fd"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queue_groups" DROP CONSTRAINT "FK_792b36e72ce120759664e31bc13"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" DROP COLUMN "queue_group_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" ADD "customer_phone" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" ADD "customer_name" jsonb`,
		);
		await queryRunner.query(`DROP TABLE "performance"."queue_groups"`);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" DROP CONSTRAINT "FK_e461db34d6e4d5ddfd90ec228f6"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" DROP COLUMN "parent_service_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" DROP COLUMN "status"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queue_groups" ADD CONSTRAINT "UQ_615f88f6ceecdf8dcab2fcdbcb0" UNIQUE ("date", "unit_id")`,
		);
	}
}
