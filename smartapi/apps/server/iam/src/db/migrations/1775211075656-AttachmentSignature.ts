import { MigrationInterface, QueryRunner } from "typeorm";

export class AttachmentSignature1775211075656 implements MigrationInterface {
	name = "AttachmentSignature1775211075656";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "attach_signature_on_attachment" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "attach_signature_on_attachment"`,
		);
	}
}
