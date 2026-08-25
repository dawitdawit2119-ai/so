import { MigrationInterface, QueryRunner } from "typeorm";

export class StorageLimit1769747557294 implements MigrationInterface {
	name = "StorageLimit1769747557294";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "dms"."employee_size_limits" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "storage_limit_bytes" bigint NOT NULL DEFAULT '0', "storage_used_bytes" bigint NOT NULL DEFAULT '0', "employee_position_id" uuid NOT NULL, CONSTRAINT "UQ_be26a6b6b36a0c7d60ad96c330c" UNIQUE ("employee_position_id"), CONSTRAINT "REL_be26a6b6b36a0c7d60ad96c330" UNIQUE ("employee_position_id"), CONSTRAINT "PK_8948c72936d3639dfc862671063" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."employee_size_limits" ADD CONSTRAINT "FK_be26a6b6b36a0c7d60ad96c330c" FOREIGN KEY ("employee_position_id") REFERENCES "iam"."employee_positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."employee_size_limits" DROP CONSTRAINT "FK_be26a6b6b36a0c7d60ad96c330c"`,
		);
		await queryRunner.query(`DROP TABLE "dms"."employee_size_limits"`);
	}
}
