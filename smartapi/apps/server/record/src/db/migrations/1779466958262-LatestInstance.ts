import { MigrationInterface, QueryRunner } from "typeorm";

export class LatestInstance1779466958262 implements MigrationInterface {
	name = "LatestInstance1779466958262";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD "is_latest" boolean NOT NULL DEFAULT true`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP COLUMN "is_latest"`,
		);
	}
}
