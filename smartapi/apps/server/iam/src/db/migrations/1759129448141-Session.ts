import { MigrationInterface, QueryRunner } from "typeorm";

export class Session1759129448141 implements MigrationInterface {
	name = "Session1759129448141";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "iam"."sessions" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL, "email" text NOT NULL, "device" text NOT NULL, "userInfo" jsonb NOT NULL, "user_id" uuid NOT NULL, CONSTRAINT "PK_3238ef96f18b355b671619111bc" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."sessions" ADD CONSTRAINT "FK_085d540d9f418cfbdc7bd55bb19" FOREIGN KEY ("user_id") REFERENCES "iam"."users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."sessions" DROP CONSTRAINT "FK_085d540d9f418cfbdc7bd55bb19"`,
		);
		await queryRunner.query(`DROP TABLE "iam"."sessions"`);
	}
}
