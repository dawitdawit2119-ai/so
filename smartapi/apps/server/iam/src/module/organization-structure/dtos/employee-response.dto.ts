import { ApiProperty } from "@nestjs/swagger";
import { Expose, Type } from "class-transformer";
import { EmployeePositionDto } from "./employee-position.dto";
import {
	ActiveEmployeeResponseDto,
	EmployeeDto,
	EmployeeResponseDto,
} from "./employee.dto";

export class EmployeePositionPaginatedDto {
	@Expose()
	@ApiProperty({ description: "Total count of employee positions" })
	count: number;

	@Expose()
	@Type(() => EmployeePositionDto)
	@ApiProperty({
		type: () => EmployeePositionDto,
		isArray: true,
		description: "List of employee positions",
	})
	items: EmployeePositionDto[];
}

export class EmployeePaginatedDto {
	@Expose()
	@ApiProperty({ description: "Total count of employees" })
	count: number;

	@Expose()
	@Type(() => EmployeeResponseDto)
	@ApiProperty({
		type: () => EmployeeResponseDto,
		isArray: true,
		description: "List of employees",
	})
	items: EmployeeResponseDto[];
}

export class ActiveEmployeePaginatedDto {
	@Expose()
	@ApiProperty({ description: "Total count of employees" })
	count: number;

	@Expose()
	@Type(() => ActiveEmployeeResponseDto)
	@ApiProperty({
		type: () => ActiveEmployeeResponseDto,
		isArray: true,
		description: "List of employees",
	})
	items: ActiveEmployeeResponseDto[];
}
