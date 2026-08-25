import { MigrationInterface, QueryRunner } from "typeorm";

export class IndexColumns1770098431029 implements MigrationInterface {
	name = "IndexColumns1770098431029";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE INDEX "IDX_ac75577bca976d6d581b0f459b" ON "dms"."document_versions" ("document_id") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_a4beb1d3504140ea7658e49fed" ON "dms"."favorite_documents" ("employee_position_id") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_198e35a39a699d179cb3558ebe" ON "dms"."documents" ("initiator_id") `,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`DROP INDEX "dms"."IDX_198e35a39a699d179cb3558ebe"`,
		);
		await queryRunner.query(
			`DROP INDEX "dms"."IDX_a4beb1d3504140ea7658e49fed"`,
		);
		await queryRunner.query(
			`DROP INDEX "dms"."IDX_ac75577bca976d6d581b0f459b"`,
		);
	}
}
