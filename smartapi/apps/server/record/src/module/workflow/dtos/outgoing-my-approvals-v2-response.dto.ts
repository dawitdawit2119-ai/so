import { Expose, Type } from "class-transformer";
import { ApiProperty } from "@nestjs/swagger";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ERecordType } from "@/so/utils/enums/statuses/record-type.enum";
import { ERecordWorkflowAction } from "@/so/utils/types/iam/record.type";
import { QueryResponseDto } from "@/so/utils/crud/dtos/query-response.dto";

class ApprovalsV2EmployeeDto {
	@Expose()
	@ApiProperty()
	id: string;

	@Expose()
	@ApiProperty()
	name: LocaleValidationDto;
}

class ApprovalsV2PositionDto {
	@Expose()
	@ApiProperty()
	id: string;

	@Expose()
	@ApiProperty()
	name: LocaleValidationDto;
}

class ApprovalsV2EmployeePositionDto {
	@Expose()
	@ApiProperty()
	id: string;

	@Expose()
	@Type(() => ApprovalsV2EmployeeDto)
	@ApiProperty({ type: () => ApprovalsV2EmployeeDto })
	employee: ApprovalsV2EmployeeDto;

	@Expose()
	@Type(() => ApprovalsV2PositionDto)
	@ApiProperty({ type: () => ApprovalsV2PositionDto })
	position: ApprovalsV2PositionDto;
}

class ApprovalsV2ContentDto {
	@Expose()
	@ApiProperty()
	id: string;

	@Expose()
	@ApiProperty()
	subject: string;

	@Expose()
	@ApiProperty({ required: false, isArray: true })
	nonSmartOfficeReceivers?: string[];
}

class ApprovalsV2UnitDto {
	@Expose()
	@ApiProperty()
	id: string;

	@Expose()
	@ApiProperty()
	name: LocaleValidationDto;
}

class ApprovalsV2ReceivingUnitDto {
	@Expose()
	@ApiProperty()
	id: string;

	@Expose()
	@Type(() => ApprovalsV2UnitDto)
	@ApiProperty({ type: () => ApprovalsV2UnitDto })
	unit: ApprovalsV2UnitDto;
}

class ApprovalsV2InitiatorDto {
	@Expose()
	@ApiProperty()
	id: string;

	@Expose()
	@Type(() => ApprovalsV2EmployeeDto)
	@ApiProperty({ type: () => ApprovalsV2EmployeeDto })
	employee: ApprovalsV2EmployeeDto;

	@Expose()
	@Type(() => ApprovalsV2PositionDto)
	@ApiProperty({ type: () => ApprovalsV2PositionDto })
	position: ApprovalsV2PositionDto;
}

class ApprovalsV2OutgoingHistoryDto {
	@Expose()
	@ApiProperty()
	id: string;

	@Expose()
	@ApiProperty()
	createdAt: Date;

	@Expose()
	@ApiProperty({ required: false })
	amharicCreatedAt?: string;

	@Expose()
	@ApiProperty()
	updatedAt: Date;

	@Expose()
	@ApiProperty({ enum: ERecordWorkflowAction })
	action: ERecordWorkflowAction;

	@Expose()
	@ApiProperty()
	version: number;

	@Expose()
	@ApiProperty({ required: false })
	comment?: string;

	@Expose()
	@Type(() => ApprovalsV2EmployeePositionDto)
	@ApiProperty({ type: () => ApprovalsV2EmployeePositionDto })
	employeePosition: ApprovalsV2EmployeePositionDto;

	@Expose()
	@Type(() => ApprovalsV2EmployeePositionDto)
	@ApiProperty({ type: () => ApprovalsV2EmployeePositionDto, required: false })
	delegatedEmployeePosition?: ApprovalsV2EmployeePositionDto;
}

export class MyRecordApprovalsV2RecordDto {
	@Expose()
	@ApiProperty()
	id: string;

	@Expose()
	@ApiProperty({ required: false })
	updatedAt?: Date;

	@Expose()
	@ApiProperty()
	createdAt: Date;

	@Expose()
	@ApiProperty({ required: false })
	amharicCreatedAt?: string;

	@Expose()
	@ApiProperty()
	statusKey: string;

	@Expose()
	@ApiProperty({ required: false })
	referenceNumber?: string;

	@Expose()
	@ApiProperty({ enum: ERecordType })
	recordTypeKey: ERecordType;

	@Expose()
	@ApiProperty({ required: false })
	letterName?: string;

	@Expose()
	@ApiProperty()
	isDelegation: boolean;

	@Expose()
	@Type(() => ApprovalsV2ContentDto)
	@ApiProperty({ type: () => ApprovalsV2ContentDto })
	content: ApprovalsV2ContentDto;

	@Expose()
	@Type(() => ApprovalsV2ReceivingUnitDto)
	@ApiProperty({ type: () => ApprovalsV2ReceivingUnitDto, isArray: true })
	receivingUnits: ApprovalsV2ReceivingUnitDto[];

	@Expose()
	@Type(() => ApprovalsV2InitiatorDto)
	@ApiProperty({ type: () => ApprovalsV2InitiatorDto })
	initiator: ApprovalsV2InitiatorDto;

	@Expose()
	@Type(() => ApprovalsV2OutgoingHistoryDto)
	@ApiProperty({ type: () => ApprovalsV2OutgoingHistoryDto, isArray: true })
	outgoingHistories: ApprovalsV2OutgoingHistoryDto[];
}

export class MyRecordApprovalsV2PaginatedDto extends QueryResponseDto(
	MyRecordApprovalsV2RecordDto,
) {}
