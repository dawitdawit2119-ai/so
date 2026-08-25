import { MigrationInterface, QueryRunner } from "typeorm";

export class OnDeleteCascade1779184986588 implements MigrationInterface {
	name = "OnDeleteCascade1779184986588";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_non_smart_receivers" DROP CONSTRAINT "FK_ba9a1788b43772e1933e66e1a1a"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_non_smart_receivers" ADD CONSTRAINT "FK_ba9a1788b43772e1933e66e1a1a" FOREIGN KEY ("record_content_id") REFERENCES "record"."record_contents"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_non_smart_receivers" DROP CONSTRAINT "FK_ba9a1788b43772e1933e66e1a1a"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_non_smart_receivers" ADD CONSTRAINT "FK_ba9a1788b43772e1933e66e1a1a" FOREIGN KEY ("record_content_id") REFERENCES "record"."record_contents"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}
}
