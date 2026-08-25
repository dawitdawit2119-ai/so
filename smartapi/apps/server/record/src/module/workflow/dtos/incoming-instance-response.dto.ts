import { Expose, Type } from "class-transformer";
import { ApiExtraModels, ApiProperty } from "@nestjs/swagger";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import {
	ERecordInitiation,
	ERecordType,
} from "@/so/utils/enums/statuses/record-type.enum";
import { PositionDto } from "@/so/utils/dtos/position.dto";
import { QueryResponseDto } from "@/so/utils/crud/dtos/query-response.dto";

class RecordContentResponseDto {
	@Expose()
	@ApiProperty({ description: "Unique identifier of the position" })
	id: string;

	@Expose()
	@ApiProperty({ description: "Subject of Record Content" })
	subject: string;
}

class EmployeeResponseDto {
	@Expose()
	@ApiProperty({ description: "Unique identifier of the position" })
	id: string;

	@Expose()
	@ApiProperty({ description: "Name of the Employee" })
	name: LocaleValidationDto;
}

class PositionResponseDto extends PositionDto {
	@Expose()
	@ApiProperty({ description: "Creation date of the position" })
	createdAt: Date;

	@Expose()
	@ApiProperty({ description: "Update date of the position" })
	updatedAt: Date;

	@Expose()
	@ApiProperty({ description: "Rank date of the position" })
	rank: number;
}

class EmployeePositionResponseDto {
	@Expose()
	@ApiProperty({ description: "Unique identifier of the position" })
	id: string;

	@Expose()
	@Type(() => EmployeeResponseDto)
	@ApiProperty({
		description: "Employee Information of initiator",
		type: () => EmployeeResponseDto,
	})
	employee: EmployeeResponseDto;

	@Expose()
	@Type(() => PositionResponseDto)
	@ApiProperty({
		description: "Position Information of initiator",
		type: () => PositionResponseDto,
	})
	position: PositionResponseDto;
}
class IncomingInstanceDto {
	@Expose()
	@ApiProperty({ description: "Unique identifier of the position" })
	id: string;

	@Expose()
	@ApiProperty({ description: "Reference Number" })
	referenceNumber?: string;

	@Expose()
	@ApiProperty({
		description: "Dispatch Date in Gregorian calendar",
		type: String,
		format: "date-time",
	})
	dispatchedDate?: Date;

	@Expose()
	@ApiProperty({
		description: "Dispatch Date in Amharic calendar",
		type: String,
	})
	amharicDispatchedDate?: string;

	@Expose()
	@ApiProperty({
		description: "Initiation Type of Record",
		enum: ERecordInitiation,
	})
	initiationType?: ERecordInitiation;

	@Expose()
	@ApiProperty({ description: "Record Type of Record", enum: ERecordType })
	recordTypeKey?: ERecordType;

	@Expose()
	@Type(() => RecordContentResponseDto)
	@ApiProperty({
		description: "Content of Record",
		type: () => RecordContentResponseDto,
		isArray: true,
	})
	content?: RecordContentResponseDto[];

	@Expose()
	@Type(() => EmployeePositionResponseDto)
	@ApiProperty({
		description: "Initiator of Record",
		type: () => EmployeePositionResponseDto,
	})
	initiator?: EmployeePositionResponseDto;
}

export class IncomingInstancePaginatedDto extends QueryResponseDto(
	IncomingInstanceDto,
) {}
