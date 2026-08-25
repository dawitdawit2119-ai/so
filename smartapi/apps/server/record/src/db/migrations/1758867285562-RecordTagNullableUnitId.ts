import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordTagNullableUnitId1758867285562
	implements MigrationInterface
{
	name = "RecordTagNullableUnitId1758867285562";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_tags" DROP CONSTRAINT "FK_3ae0f8510d5ef61075c3f9d444b"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_tags" ALTER COLUMN "unitId" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_tags" ADD CONSTRAINT "FK_3ae0f8510d5ef61075c3f9d444b" FOREIGN KEY ("unitId") REFERENCES "iam"."units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_tags" ADD CONSTRAINT "UQ_63e86520334d999c53b94a722e9" UNIQUE ("key")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_tags" DROP CONSTRAINT "UQ_63e86520334d999c53b94a722e9"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_tags" DROP CONSTRAINT "FK_3ae0f8510d5ef61075c3f9d444b"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_tags" ALTER COLUMN "unitId" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_tags" ADD CONSTRAINT "FK_3ae0f8510d5ef61075c3f9d444b" FOREIGN KEY ("unitId") REFERENCES "iam"."units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}
}
