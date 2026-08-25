import {
	BadRequestException,
	ExecutionContext,
	Query,
	createParamDecorator,
} from "@nestjs/common";
import { QueryParamsDto } from "../dtos/query-object.dto";
import type { FindOptionsOrder } from "typeorm";

export const QueryParams = createParamDecorator(
	<T>(
		defaults: Partial<QueryParamsDto<T>> = {},
		ctx: ExecutionContext,
	): QueryParamsDto<T> => {
		const request = ctx.switchToHttp().getRequest();
		const query = request.query;

		const skip =
			(query.skip !== undefined ? Number.parseInt(query.skip) : undefined) ??
			defaults.skip ??
			0;

		const take =
			(query.take !== undefined ? Number.parseInt(query.take) : undefined) ??
			defaults.take ??
			10;

		const rawOrderBy = query.orderBy as string | undefined;
		let order: FindOptionsOrder<T> | undefined;

		if (rawOrderBy) {
			order = {} as FindOptionsOrder<T>;
			for (const pair of rawOrderBy.split(",")) {
				const [field, direction] = pair.split(":");
				if (!field) {
					throw new BadRequestException("Invalid orderBy: missing field.");
				}
				(order as any)[field] = {
					direction: direction?.toUpperCase() === "DESC" ? "DESC" : "ASC",
					nulls: "LAST",
				};
			}
		} else if (defaults.order) {
			order = defaults.order;
		}

		const rest = ctx.switchToHttp().getRequest().query;

		return { skip, take, order, ...rest } as QueryParamsDto<T>;
	},
);
