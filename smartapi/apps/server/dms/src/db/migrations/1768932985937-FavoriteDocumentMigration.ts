import { MigrationInterface, QueryRunner } from "typeorm";

export class FavoriteDocumentMigration1768932985937
	implements MigrationInterface
{
	name = "FavoriteDocumentMigration1768932985937";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."favorite_documents" DROP CONSTRAINT "CHK_456ad7183bb5cbf25722996ad7"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."favorite_documents" ADD CONSTRAINT "CHK_b9443cb2ffa4e1eb00bf49afcb" CHECK (NOT ("document_id" IS NOT NULL AND "folder_id" IS NOT NULL))`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."favorite_documents" DROP CONSTRAINT "CHK_b9443cb2ffa4e1eb00bf49afcb"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."favorite_documents" ADD CONSTRAINT "CHK_456ad7183bb5cbf25722996ad7" CHECK (((document_id IS NULL) AND (folder_id IS NULL)))`,
		);
	}
}
