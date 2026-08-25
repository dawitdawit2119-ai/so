import { MigrationInterface, QueryRunner } from "typeorm";

export class PositionTypePermissionCascade1754665722475
	implements MigrationInterface
{
	name = "PositionTypePermissionCascade1754665722475";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" DROP CONSTRAINT "FK_71f39c482e262f1dc0dfe60d693"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" DROP CONSTRAINT "FK_cfbf55e26855320449bfd71f5ee"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" ADD CONSTRAINT "FK_cfbf55e26855320449bfd71f5ee" FOREIGN KEY ("project_id") REFERENCES "iam"."projects"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" ADD CONSTRAINT "FK_71f39c482e262f1dc0dfe60d693" FOREIGN KEY ("position_type_id") REFERENCES "iam"."position_types"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" DROP CONSTRAINT "FK_71f39c482e262f1dc0dfe60d693"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" DROP CONSTRAINT "FK_cfbf55e26855320449bfd71f5ee"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" ADD CONSTRAINT "FK_cfbf55e26855320449bfd71f5ee" FOREIGN KEY ("project_id") REFERENCES "iam"."projects"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" ADD CONSTRAINT "FK_71f39c482e262f1dc0dfe60d693" FOREIGN KEY ("position_type_id") REFERENCES "iam"."position_types"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}
}
