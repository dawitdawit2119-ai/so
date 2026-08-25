import { Type } from "class-transformer";
import { IsInt, IsOptional, Min } from "class-validator";
import { FindOptionsOrder, FindOptionsWhere } from "typeorm";

export interface OrderByEntry {
	field: string;
	order: "ASC" | "DESC";
}

export interface QueryParamsDto<U> {
	skip: number;
	take: number;
	order: FindOptionsOrder<U | undefined>;
}

export class QueryParamsDto<U> {
	@IsInt()
	@Min(0)
	@IsOptional()
	@Type(() => Number)
	skip: number;

	@IsInt()
	@Min(1)
	@IsOptional()
	@Type(() => Number)
	take: number;

	@IsOptional()
	order: FindOptionsOrder<U | undefined>;
}
