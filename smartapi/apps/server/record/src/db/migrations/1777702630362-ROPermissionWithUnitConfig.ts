import { MigrationInterface, QueryRunner } from "typeorm";

export class ROPermissionWithUnitConfig1777702630362
	implements MigrationInterface
{
	name = "ROPermissionWithUnitConfig1777702630362";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP CONSTRAINT "FK_6d610d52899935ab09e442d1472"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD CONSTRAINT "FK_3517957d9a1f16e3cc014f8aca6" FOREIGN KEY ("teeter_id") REFERENCES "iam"."employee_stamps"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP CONSTRAINT "FK_3517957d9a1f16e3cc014f8aca6"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD CONSTRAINT "FK_6d610d52899935ab09e442d1472" FOREIGN KEY ("teeter_id") REFERENCES "iam"."employee_stamps"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}
}
