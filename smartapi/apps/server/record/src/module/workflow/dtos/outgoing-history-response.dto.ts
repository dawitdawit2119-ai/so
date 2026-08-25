import { Expose, Type } from "class-transformer";
import { ApiProperty } from "@nestjs/swagger";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ERecordType } from "@/so/utils/enums/statuses/record-type.enum";
import { ERecordWorkflowAction } from "@/so/utils/types/iam/record.type";
import { QueryResponseDto } from "@/so/utils/crud/dtos/query-response.dto";

class OutgoingHistoryEmployeeDto {
	@Expose()
	@ApiProperty()
	id: string;

	@Expose()
	@ApiProperty()
	name: LocaleValidationDto;
}

class OutgoingHistoryPositionDto {
	@Expose()
	@ApiProperty()
	id: string;

	@Expose()
	@ApiProperty()
	name: LocaleValidationDto;
}

class OutgoingHistoryEmployeePositionDto {
	@Expose()
	@ApiProperty()
	id: string;

	@Expose()
	@Type(() => OutgoingHistoryEmployeeDto)
	@ApiProperty({ type: () => OutgoingHistoryEmployeeDto })
	employee: OutgoingHistoryEmployeeDto;

	@Expose()
	@Type(() => OutgoingHistoryPositionDto)
	@ApiProperty({ type: () => OutgoingHistoryPositionDto })
	position: OutgoingHistoryPositionDto;
}

class OutgoingHistoryContentDto {
	@Expose()
	@ApiProperty()
	id: string;

	@Expose()
	@ApiProperty()
	subject: string;

	@Expose()
	@ApiProperty({ required: false, isArray: true })
	nonSmartOfficeReceivers?: string[];

	@Expose()
	@ApiProperty()
	recordId: string;
}

class OutgoingHistoryUnitDto {
	@Expose()
	@ApiProperty()
	id: string;

	@Expose()
	@ApiProperty()
	name: LocaleValidationDto;
}

class OutgoingHistoryReceivingUnitDto {
	@Expose()
	@ApiProperty()
	id: string;

	@Expose()
	@Type(() => OutgoingHistoryUnitDto)
	@ApiProperty({ type: () => OutgoingHistoryUnitDto })
	unit: OutgoingHistoryUnitDto;
}

class OutgoingHistoryRecordDto {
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
	@Type(() => OutgoingHistoryReceivingUnitDto)
	@ApiProperty({ type: () => OutgoingHistoryReceivingUnitDto, isArray: true })
	receivingUnits: OutgoingHistoryReceivingUnitDto[];

	@Expose()
	@ApiProperty()
	initiator: { id: string };

	@Expose()
	@Type(() => OutgoingHistoryEmployeeDto)
	@ApiProperty({ type: () => OutgoingHistoryEmployeeDto })
	initiatorEmployee: OutgoingHistoryEmployeeDto;

	@Expose()
	@Type(() => OutgoingHistoryPositionDto)
	@ApiProperty({ type: () => OutgoingHistoryPositionDto })
	initiatorPosition: OutgoingHistoryPositionDto;
}

export class MyRecordOutgoingHistoryItemDto {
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
	@Type(() => OutgoingHistoryEmployeePositionDto)
	@ApiProperty({ type: () => OutgoingHistoryEmployeePositionDto })
	employeePosition: OutgoingHistoryEmployeePositionDto;

	@Expose()
	@Type(() => OutgoingHistoryEmployeePositionDto)
	@ApiProperty({
		type: () => OutgoingHistoryEmployeePositionDto,
		required: false,
	})
	delegatedEmployeePosition?: OutgoingHistoryEmployeePositionDto;

	@Expose()
	@Type(() => OutgoingHistoryContentDto)
	@ApiProperty({ type: () => OutgoingHistoryContentDto })
	recordContent: OutgoingHistoryContentDto;

	@Expose()
	@Type(() => OutgoingHistoryRecordDto)
	@ApiProperty({ type: () => OutgoingHistoryRecordDto })
	record: OutgoingHistoryRecordDto;
}

export class MyRecordOutgoingHistoryPaginatedDto extends QueryResponseDto(
	MyRecordOutgoingHistoryItemDto,
) {}
