import { MigrationInterface, QueryRunner } from "typeorm";

export class ChangePositionToUser1771222686701 implements MigrationInterface {
	name = "ChangePositionToUser1771222686701";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."favorite_documents" DROP CONSTRAINT "UQ_de54f96097a440f1ea84ab040ab"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."favorite_documents" DROP CONSTRAINT "UQ_11a3405b7034efc42d0aa892fb5"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."favorite_documents" ADD "user_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."folders" ADD "user_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" ADD "user_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_0a09dcd10b8ca91a38e736cf67" ON "dms"."favorite_documents" ("user_id") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_c7481daf5059307842edef74d7" ON "dms"."documents" ("user_id") `,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."favorite_documents" ADD CONSTRAINT "UQ_ecc11e89576c3eff877997c8f2c" UNIQUE ("user_id", "folder_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."favorite_documents" ADD CONSTRAINT "UQ_28281c4681a76e5e85e8398eed1" UNIQUE ("user_id", "document_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."favorite_documents" ADD CONSTRAINT "FK_0a09dcd10b8ca91a38e736cf675" FOREIGN KEY ("user_id") REFERENCES "iam"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."folders" ADD CONSTRAINT "FK_71af7633de585b66b4db26734c9" FOREIGN KEY ("user_id") REFERENCES "iam"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" ADD CONSTRAINT "FK_c7481daf5059307842edef74d73" FOREIGN KEY ("user_id") REFERENCES "iam"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" DROP CONSTRAINT "FK_c7481daf5059307842edef74d73"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."folders" DROP CONSTRAINT "FK_71af7633de585b66b4db26734c9"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."favorite_documents" DROP CONSTRAINT "FK_0a09dcd10b8ca91a38e736cf675"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."favorite_documents" DROP CONSTRAINT "UQ_28281c4681a76e5e85e8398eed1"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."favorite_documents" DROP CONSTRAINT "UQ_ecc11e89576c3eff877997c8f2c"`,
		);
		await queryRunner.query(
			`DROP INDEX "dms"."IDX_c7481daf5059307842edef74d7"`,
		);
		await queryRunner.query(
			`DROP INDEX "dms"."IDX_0a09dcd10b8ca91a38e736cf67"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" DROP COLUMN "user_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."folders" DROP COLUMN "user_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."favorite_documents" DROP COLUMN "user_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."favorite_documents" ADD CONSTRAINT "UQ_11a3405b7034efc42d0aa892fb5" UNIQUE ("employee_position_id", "document_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."favorite_documents" ADD CONSTRAINT "UQ_de54f96097a440f1ea84ab040ab" UNIQUE ("employee_position_id", "folder_id")`,
		);
	}
}
