import { MigrationInterface, QueryRunner } from "typeorm";

export class FileInfoOnTemplate1771060756589 implements MigrationInterface {
	name = "FileInfoOnTemplate1771060756589";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."folders" ALTER COLUMN "search_vector" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" ALTER COLUMN "search_vector" SET NOT NULL`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" ALTER COLUMN "search_vector" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."folders" ALTER COLUMN "search_vector" DROP NOT NULL`,
		);
	}
}
