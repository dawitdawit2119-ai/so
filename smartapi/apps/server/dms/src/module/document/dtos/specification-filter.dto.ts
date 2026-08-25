import {
	FilterLogic,
	FilterOperator,
} from "src/util/dms-specification-filter.types";
import { ApiPropertyOptional } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import {
	ArrayMinSize,
	IsArray,
	IsEnum,
	IsNotEmpty,
	IsOptional,
	IsString,
	ValidateNested,
} from "class-validator";

function parseJsonValue(value: unknown): unknown {
	if (typeof value !== "string") {
		return value;
	}
	const trimmed = value.trim();
	if (!trimmed) {
		return undefined;
	}
	try {
		return JSON.parse(trimmed);
	} catch {
		return value;
	}
}

export class FilterConditionDto {
	@ApiPropertyOptional({
		description:
			"Field to filter on (e.g. name, nameEn, slug, type, documentType, createdAt, ownerName, fileSize, parentId, folderId, id)",
		example: "name",
	})
	@IsNotEmpty()
	@IsString()
	field: string;

	@ApiPropertyOptional({
		enum: FilterOperator,
		description: "Comparison operator",
		example: FilterOperator.CONTAINS,
	})
	@IsEnum(FilterOperator)
	operator: FilterOperator;

	@ApiPropertyOptional({
		description: "Single value for unary/binary operators",
	})
	@IsOptional()
	value?: unknown;

	@ApiPropertyOptional({
		description: "Multiple values for `in`, `notIn`, or `between`",
		type: "array",
	})
	@IsOptional()
	@IsArray()
	values?: unknown[];
}

export class FilterSpecificationDto {
	@ApiPropertyOptional({
		enum: FilterLogic,
		default: FilterLogic.AND,
		description: "How to combine conditions and nested groups at this level",
	})
	@IsOptional()
	@IsEnum(FilterLogic)
	logic?: FilterLogic = FilterLogic.AND;

	@ApiPropertyOptional({
		type: [FilterConditionDto],
		description: "Leaf filter conditions",
	})
	@IsOptional()
	@IsArray()
	@ArrayMinSize(1)
	@ValidateNested({ each: true })
	@Type(() => FilterConditionDto)
	conditions?: FilterConditionDto[];

	@ApiPropertyOptional({
		type: [FilterSpecificationDto],
		description: "Nested filter groups for aggregate AND/OR composition",
	})
	@IsOptional()
	@IsArray()
	@ArrayMinSize(1)
	@ValidateNested({ each: true })
	@Type(() => FilterSpecificationDto)
	groups?: FilterSpecificationDto[];
}

/** Parses `spec` / `filters` from a JSON query string or object. */
export function parseSpecificationFilter(value: unknown): unknown {
	return parseJsonValue(value);
}
