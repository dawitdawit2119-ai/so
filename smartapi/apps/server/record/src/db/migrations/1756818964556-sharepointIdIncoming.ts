import { MigrationInterface, QueryRunner } from "typeorm";

export class SharepointIdIncoming1756818964556 implements MigrationInterface {
	name = "SharepointIdIncoming1756818964556";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD "sharepoint_id" character varying`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP COLUMN "sharepoint_id"`,
		);
	}
}
