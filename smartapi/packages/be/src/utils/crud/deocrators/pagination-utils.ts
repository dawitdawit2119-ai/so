import { SelectQueryBuilder } from "typeorm";
import { QueryParamsDto } from "../dtos/query-object.dto";

export function applyPagination<T>(
	qb: SelectQueryBuilder<T>,
	query: QueryParamsDto<T>,
): SelectQueryBuilder<T> {
	qb.skip(query.skip).take(query.take);

	if (query.order && Object.keys(query.order).length > 0) {
		let first = true;
		for (const [field, direction] of Object.entries(query.order)) {
			let dir: string;
			let nulls: "FIRST" | "LAST";
			if (typeof direction === "string") {
				nulls = "LAST";
			} else {
				const order = direction as {
					direction: "ASC" | "DESC";
					nulls: "LAST" | "FIRST";
				};
				dir = order.direction.toUpperCase() === "DESC" ? "DESC" : "ASC";
				nulls = order.nulls;
			}

			if (first) {
				qb.orderBy(
					field,
					dir as "ASC" | "DESC",
					nulls === "LAST" ? "NULLS LAST" : "NULLS FIRST",
				);
				first = false;
			} else {
				qb.addOrderBy(
					field,
					dir as "ASC" | "DESC",
					nulls === "LAST" ? "NULLS LAST" : "NULLS FIRST",
				);
			}
		}
	}

	return qb;
}
