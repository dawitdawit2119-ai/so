/** All `$N` placeholder indexes in a SQL string (supports `$N::type` casts). */
export const sqlParamIndexes = (sql: string): number[] => {
	const indexes = new Set<number>();
	const re = /\$(\d+)(?:::)?/g;
	for (const match of sql.matchAll(re)) {
		indexes.add(Number(match[1]));
	}
	return [...indexes].sort((a, b) => a - b);
};

/** Highest `$N` placeholder index in a SQL string (ignores `$N::type` casts). */
export const maxSqlParamIndex = (sql: string): number => {
	const indexes = sqlParamIndexes(sql);
	return indexes.length > 0 ? indexes[indexes.length - 1] : 0;
};

/** Missing indexes in `1..max($N)` — Postgres still allocates these and cannot type them. */
export const findSqlParamGaps = (sql: string): number[] => {
	const indexes = new Set(sqlParamIndexes(sql));
	const max = maxSqlParamIndex(sql);
	const gaps: number[] = [];
	for (let i = 1; i <= max; i++) {
		if (!indexes.has(i)) {
			gaps.push(i);
		}
	}
	return gaps;
};

/**
 * Ensures SQL `$N` placeholders are contiguous from 1..N and match `params.length`.
 *
 * Gaps (e.g. `$3` + `$5` with unused `$4: null`) cause:
 * `could not determine data type of parameter $4`
 */
export const assertSqlParamCount = (
	label: string,
	sql: string,
	params: readonly unknown[],
): void => {
	const expected = maxSqlParamIndex(sql);
	const actual = params.length;
	if (expected !== actual) {
		throw new Error(
			`${label}: SQL expects ${expected} parameters but received ${actual}`,
		);
	}

	const gaps = findSqlParamGaps(sql);
	if (gaps.length > 0) {
		throw new Error(
			`${label}: SQL has parameter gaps at $${gaps.join(", $")}. ` +
				`Postgres cannot infer types for unused slots — reference every $N ` +
				`(e.g. AND ($N::uuid IS NULL)) or renumber binds contiguously.`,
		);
	}
};
