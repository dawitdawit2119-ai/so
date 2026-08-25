import { applyDecorators } from "@nestjs/common";
import { ApiQuery } from "@nestjs/swagger";

export function ApiPaginationQuery() {
	return applyDecorators(
		ApiQuery({ name: "skip", required: false }),
		ApiQuery({ name: "take", required: false }),
		ApiQuery({
			name: "orderBy",
			required: false,
			type: String,
			description: "Comma-separated field:order pairs (e.g. id:ASC,name:DESC)",
		}),
	);
}
