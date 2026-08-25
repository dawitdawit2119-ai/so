export const subtreeCteSql = (
	rootParam = "$1",
	cteName = "subtree",
	positionTable = "iam.positions",
) => `WITH RECURSIVE ${cteName} AS (
	SELECT id
	FROM ${positionTable}
	WHERE id = ${rootParam} AND deleted_at IS NULL
	UNION ALL
	SELECT p.id
	FROM ${positionTable} p
	INNER JOIN ${cteName} s ON s.id = p.parent_position_id
	WHERE p.deleted_at IS NULL
)`;

export const subtreePredicateSql = (
	column = "g.position_id",
	cteName = "subtree",
) => `${column} IN (SELECT id FROM ${cteName})`;
