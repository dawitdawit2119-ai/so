import { Expose, Type } from "class-transformer";
import { ApiProperty } from "@nestjs/swagger";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import {
	ERecordInitiation,
	ERecordType,
} from "@/so/utils/enums/statuses/record-type.enum";
import { EIncomingWorkflowStatus } from "@/so/utils/enums/statuses/workflow-status.enum";
import { QueryResponseDto } from "@/so/utils/crud/dtos/query-response.dto";

class MyInboxV2ContentDto {
	@Expose()
	@ApiProperty()
	id: string;

	@Expose()
	@ApiProperty()
	subject: string;
}

class MyInboxV2EmployeeDto {
	@Expose()
	@ApiProperty()
	id: string;

	@Expose()
	@ApiProperty()
	name: LocaleValidationDto;
}

class MyInboxV2PositionDto {
	@Expose()
	@ApiProperty()
	id: string;

	@Expose()
	@ApiProperty()
	name: LocaleValidationDto;
}

class MyInboxV2OrganizationDto {
	@Expose()
	@ApiProperty()
	id: string;

	@Expose()
	@ApiProperty()
	name: LocaleValidationDto;
}

class MyInboxV2UnitDto {
	@Expose()
	@ApiProperty()
	id: string;

	@Expose()
	@ApiProperty()
	name: LocaleValidationDto;

	@Expose()
	@Type(() => MyInboxV2OrganizationDto)
	@ApiProperty({ type: () => MyInboxV2OrganizationDto })
	organization: MyInboxV2OrganizationDto;
}

class MyInboxV2InitiatorDto {
	@Expose()
	@ApiProperty()
	id: string;

	@Expose()
	@Type(() => MyInboxV2EmployeeDto)
	@ApiProperty({ type: () => MyInboxV2EmployeeDto })
	employee: MyInboxV2EmployeeDto;

	@Expose()
	@Type(() => MyInboxV2PositionDto)
	@ApiProperty({ type: () => MyInboxV2PositionDto })
	position: MyInboxV2PositionDto;

	@Expose()
	@Type(() => MyInboxV2UnitDto)
	@ApiProperty({ type: () => MyInboxV2UnitDto })
	unit: MyInboxV2UnitDto;
}

class MyInboxV2IncomingInstanceDto {
	@Expose()
	@ApiProperty()
	id: string;

	@Expose()
	@ApiProperty()
	isRead: boolean;

	@Expose()
	@ApiProperty()
	amharicCreatedAt: string;

	@Expose()
	@ApiProperty()
	createdAt: Date;

	@Expose()
	@ApiProperty({ enum: EIncomingWorkflowStatus })
	status: EIncomingWorkflowStatus;

	@Expose()
	@ApiProperty({ required: false })
	comment?: string;

	@Expose()
	@ApiProperty({ required: false })
	repliedAt?: Date;

	@Expose()
	@ApiProperty({ required: false })
	amharicRepliedAt?: string;

	@Expose()
	@ApiProperty({ required: false })
	respondedAt?: Date;

	@Expose()
	@ApiProperty({ required: false })
	amharicRespondedAt?: string;

	@Expose()
	@ApiProperty({ required: false })
	reassignAt?: Date;

	@Expose()
	@ApiProperty({ required: false })
	amharicReassignedAt?: string;

	@Expose()
	@Type(() => MyInboxV2PositionDto)
	@ApiProperty({ type: () => MyInboxV2PositionDto })
	assigneePosition: MyInboxV2PositionDto;

	@Expose()
	@ApiProperty()
	assigner: { id: string };

	@Expose()
	@Type(() => MyInboxV2EmployeeDto)
	@ApiProperty({ type: () => MyInboxV2EmployeeDto })
	assigneeEmployee: MyInboxV2EmployeeDto;

	@Expose()
	@ApiProperty({ required: false })
	delegator?: { id: string };

	@Expose()
	@Type(() => MyInboxV2EmployeeDto)
	@ApiProperty({ type: () => MyInboxV2EmployeeDto, required: false })
	delegatedEmployee?: MyInboxV2EmployeeDto;
}

export class MyIncomingInboxV2RecordDto {
	@Expose()
	@ApiProperty()
	id: string;

	@Expose()
	@ApiProperty({ enum: ERecordInitiation })
	initiationType: ERecordInitiation;

	@Expose()
	@ApiProperty({ required: false })
	dispatchedDate?: Date;

	@Expose()
	@ApiProperty({ required: false })
	amharicDispatchedDate?: string;

	@Expose()
	@ApiProperty({ enum: ERecordType })
	recordTypeKey: ERecordType;

	@Expose()
	@ApiProperty({ required: false })
	letterNumber?: string;

	@Expose()
	@ApiProperty({ required: false })
	referenceNumber?: string;

	@Expose()
	@ApiProperty({ required: false })
	metadata?: Record<string, unknown>;

	@Expose()
	@ApiProperty({ required: false })
	letterName?: string;

	@Expose()
	@ApiProperty()
	isUrgent: boolean;

	@Expose()
	@ApiProperty()
	isDelegation: boolean;

	@Expose()
	@Type(() => MyInboxV2ContentDto)
	@ApiProperty({ type: () => MyInboxV2ContentDto })
	content: MyInboxV2ContentDto;

	@Expose()
	@Type(() => MyInboxV2InitiatorDto)
	@ApiProperty({ type: () => MyInboxV2InitiatorDto })
	initiator: MyInboxV2InitiatorDto;

	@Expose()
	@Type(() => MyInboxV2IncomingInstanceDto)
	@ApiProperty({ type: () => MyInboxV2IncomingInstanceDto, isArray: true })
	incomingInstances: MyInboxV2IncomingInstanceDto[];
}

export class MyIncomingInboxV2PaginatedDto extends QueryResponseDto(
	MyIncomingInboxV2RecordDto,
) {}
