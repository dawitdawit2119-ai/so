import { ApiProperty } from "@nestjs/swagger";
import { Expose } from "class-transformer";

export function QueryResponseDto<T>(itemType: new () => T) {
	class ApiResponseDto {
		@Expose()
		@ApiProperty({ type: itemType, isArray: true })
		items: T[];

		@Expose()
		@ApiProperty()
		count: number;
	}
	return ApiResponseDto;
}
