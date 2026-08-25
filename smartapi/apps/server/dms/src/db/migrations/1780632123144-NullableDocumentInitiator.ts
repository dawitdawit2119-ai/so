import { MigrationInterface, QueryRunner } from "typeorm";

export class NullableDocumentInitiator1780600000000
	implements MigrationInterface
{
	name = "NullableDocumentInitiator1780600000000";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" ALTER COLUMN "initiator_id" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ALTER COLUMN "employee_position_id" DROP NOT NULL`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ALTER COLUMN "employee_position_id" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" ALTER COLUMN "initiator_id" SET NOT NULL`,
		);
	}
}
