import { MigrationInterface, QueryRunner } from "typeorm";

export class AssignCCdRecords1761000604997 implements MigrationInterface {
	name = "AssignCCdRecords1761000604997";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD "record_cc_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD CONSTRAINT "FK_f74fda08a8ce41eefaae1f73786" FOREIGN KEY ("record_cc_id") REFERENCES "record"."record_ccs"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP CONSTRAINT "FK_f74fda08a8ce41eefaae1f73786"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP COLUMN "record_cc_id"`,
		);
	}
}
