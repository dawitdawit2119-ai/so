import { MigrationInterface, QueryRunner } from "typeorm";

export class ServiceCategory1763583772849 implements MigrationInterface {
	name = "ServiceCategory1763583772849";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" DROP CONSTRAINT "FK_b669b194265697140d2c9ed25ae"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" RENAME COLUMN "service_id" TO "service_category_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" ADD CONSTRAINT "FK_8d317fc75c03f30887d35dc1099" FOREIGN KEY ("service_category_id") REFERENCES "performance"."service_categories"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" DROP CONSTRAINT "FK_8d317fc75c03f30887d35dc1099"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" RENAME COLUMN "service_category_id" TO "service_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" ADD CONSTRAINT "FK_b669b194265697140d2c9ed25ae" FOREIGN KEY ("service_id") REFERENCES "performance"."service_categories"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}
}
