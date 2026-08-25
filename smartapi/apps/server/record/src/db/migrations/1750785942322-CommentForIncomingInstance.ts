import { MigrationInterface, QueryRunner } from "typeorm";

export class CommentForIncomingInstance1750785942322
	implements MigrationInterface
{
	name = "CommentForIncomingInstance1750785942322";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD "comment" text`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP COLUMN "comment"`,
		);
	}
}
