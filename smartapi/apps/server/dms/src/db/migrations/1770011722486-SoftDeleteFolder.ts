import { MigrationInterface, QueryRunner } from "typeorm";

export class SoftDeleteFolder1770011722486 implements MigrationInterface {
	name = "SoftDeleteFolder1770011722486";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."favorite_documents" DROP CONSTRAINT "FK_2fde9f8fc6f16547d8b597bc34d"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."favorite_documents" DROP CONSTRAINT "FK_fb63ca8806a1597dd1f84541bd0"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" DROP CONSTRAINT "FK_e0ccba38ea80d444e2f4614d7cd"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."folders" ADD "deleted_at" TIMESTAMP WITH TIME ZONE`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."favorite_documents" ADD CONSTRAINT "FK_2fde9f8fc6f16547d8b597bc34d" FOREIGN KEY ("document_id") REFERENCES "dms"."documents"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."favorite_documents" ADD CONSTRAINT "FK_fb63ca8806a1597dd1f84541bd0" FOREIGN KEY ("folder_id") REFERENCES "dms"."folders"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" ADD CONSTRAINT "FK_e0ccba38ea80d444e2f4614d7cd" FOREIGN KEY ("folder_id") REFERENCES "dms"."folders"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" DROP CONSTRAINT "FK_e0ccba38ea80d444e2f4614d7cd"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."favorite_documents" DROP CONSTRAINT "FK_fb63ca8806a1597dd1f84541bd0"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."favorite_documents" DROP CONSTRAINT "FK_2fde9f8fc6f16547d8b597bc34d"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."folders" DROP COLUMN "deleted_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" ADD CONSTRAINT "FK_e0ccba38ea80d444e2f4614d7cd" FOREIGN KEY ("folder_id") REFERENCES "dms"."folders"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."favorite_documents" ADD CONSTRAINT "FK_fb63ca8806a1597dd1f84541bd0" FOREIGN KEY ("folder_id") REFERENCES "dms"."folders"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."favorite_documents" ADD CONSTRAINT "FK_2fde9f8fc6f16547d8b597bc34d" FOREIGN KEY ("document_id") REFERENCES "dms"."documents"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}
}
