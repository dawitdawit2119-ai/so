import { MigrationInterface, QueryRunner } from "typeorm";

export class AssignerPositionId1781020000000 implements MigrationInterface {
	name = "AssignerPositionId1781020000000";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD COLUMN "assigner_position_id" uuid`,
		);

		await queryRunner.query(
			`UPDATE "record"."incoming_instances" ii
       SET assigner_position_id = ep.position_id
       FROM "iam"."employee_positions" ep
       WHERE ii.assigner_id = ep.id`,
		);

		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ALTER COLUMN "assigner_position_id" SET NOT NULL`,
		);

		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ALTER COLUMN "assigner_id" DROP NOT NULL`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ALTER COLUMN "assigner_id" SET NOT NULL`,
		);

		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP COLUMN "assigner_position_id"`,
		);
	}
}
