import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordCollaborationSignature1750163558581
	implements MigrationInterface
{
	name = "RecordCollaborationSignature1750163558581";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" DROP CONSTRAINT "FK_3cad5c66ceead66dcc3a7983015"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" ALTER COLUMN "record_collaborator_id" DROP NOT NULL`,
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
			`ALTER TABLE "record"."record_signatures" ALTER COLUMN "record_collaborator_id" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" ADD CONSTRAINT "FK_3cad5c66ceead66dcc3a7983015" FOREIGN KEY ("record_collaborator_id") REFERENCES "record"."record_collaborators"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
	}
}
