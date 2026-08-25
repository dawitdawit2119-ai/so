import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordCollaborationSignature1749898474920
	implements MigrationInterface
{
	name = "RecordCollaborationSignature1749898474920";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" ADD "record_collaborator_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" ADD CONSTRAINT "UQ_3cad5c66ceead66dcc3a7983015" UNIQUE ("record_collaborator_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" ADD CONSTRAINT "FK_3cad5c66ceead66dcc3a7983015" FOREIGN KEY ("record_collaborator_id") REFERENCES "record"."record_collaborators"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" DROP CONSTRAINT "FK_3cad5c66ceead66dcc3a7983015"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" DROP CONSTRAINT "UQ_3cad5c66ceead66dcc3a7983015"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" DROP COLUMN "record_collaborator_id"`,
		);
	}
}
