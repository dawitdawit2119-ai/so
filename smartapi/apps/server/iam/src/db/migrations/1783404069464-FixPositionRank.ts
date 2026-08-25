import { MigrationInterface, QueryRunner } from "typeorm";

export class FixPositionRank1783404069464 implements MigrationInterface {
	name = "FixPositionRank1783404069464";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
			WITH RECURSIVE position_depth AS (
				SELECT id, 0 AS depth
				FROM iam.positions
				WHERE parent_position_id IS NULL
					AND deleted_at IS NULL

				UNION ALL

				SELECT p.id, pd.depth + 1
				FROM iam.positions p
				INNER JOIN position_depth pd ON p.parent_position_id = pd.id
				WHERE p.deleted_at IS NULL
			)
			UPDATE iam.positions p
			SET rank = pd.depth
			FROM position_depth pd
			WHERE p.id = pd.id
		`);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
			UPDATE iam.positions SET rank = 0
		`);
	}
}
