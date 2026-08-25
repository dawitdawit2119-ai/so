import { MigrationInterface, QueryRunner } from "typeorm";

export class QueueService1763530674236 implements MigrationInterface {
	name = "QueueService1763530674236";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" DROP CONSTRAINT "FK_b669b194265697140d2c9ed25ae"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" ADD "service_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" ADD "unit_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" ADD "estimatedTime" integer NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" ADD "estimatedTimeUnit" character varying NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" ADD CONSTRAINT "FK_102c6e5b9297eff8bc372994200" FOREIGN KEY ("service_id") REFERENCES "performance"."services"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" ADD CONSTRAINT "FK_e1f394a077ca3ee0cafce3bec21" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" ADD CONSTRAINT "FK_b669b194265697140d2c9ed25ae" FOREIGN KEY ("service_id") REFERENCES "performance"."service_categories"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" DROP CONSTRAINT "FK_b669b194265697140d2c9ed25ae"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" DROP CONSTRAINT "FK_e1f394a077ca3ee0cafce3bec21"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" DROP CONSTRAINT "FK_102c6e5b9297eff8bc372994200"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" DROP COLUMN "estimatedTimeUnit"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" DROP COLUMN "estimatedTime"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" DROP COLUMN "unit_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" DROP COLUMN "service_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" ADD CONSTRAINT "FK_b669b194265697140d2c9ed25ae" FOREIGN KEY ("service_id") REFERENCES "performance"."services"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}
}
