import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
	EEmployeePositionChangeStatus,
	EEmployeePositionChangeType,
} from "@/so/utils/enums/statuses/employee-position-change-request.enum";
import {
	ArrayMinSize,
	IsArray,
	IsEnum,
	IsNotEmpty,
	IsOptional,
	IsString,
	IsUUID,
	ValidateIf,
} from "class-validator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { EmployeePositionChangeRequest } from "@/so/entities/iam/organization-structure/employee-position-change-request.entity";

export class CreateAssignChangeRequestDto {
	@ApiProperty()
	@IsUUID()
	employeeId: string;

	@ApiProperty()
	@IsUUID()
	toPositionId: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	requestReason?: string;
}

export class CreateTransferChangeRequestDto {
	@ApiProperty()
	@IsUUID()
	employeeId: string;

	@ApiProperty()
	@IsUUID()
	fromPositionId: string;

	@ApiProperty()
	@IsUUID()
	toPositionId: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	requestReason?: string;
}

export class CreateRemoveChangeRequestDto {
	@ApiProperty()
	@IsUUID()
	employeeId: string;

	@ApiProperty()
	@IsUUID()
	positionId: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	requestReason?: string;
}

export class ReviewEmployeePositionChangeRequestDto {
	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	reviewComment?: string;
}

export class RejectEmployeePositionChangeRequestDto extends ReviewEmployeePositionChangeRequestDto {
	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	reviewComment?: string;
}

export class BulkApproveEmployeePositionChangeRequestsDto extends ReviewEmployeePositionChangeRequestDto {
	@ApiPropertyOptional({ type: [String] })
	@ValidateIf((dto) => !dto.unitId && !dto.batchId)
	@IsArray()
	@ArrayMinSize(1)
	@IsUUID("4", { each: true })
	ids?: string[];

	@ApiPropertyOptional()
	@ValidateIf((dto) => !dto.ids?.length)
	@IsUUID()
	unitId?: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsUUID()
	organizationId?: string;

	@ApiPropertyOptional({ enum: EEmployeePositionChangeType })
	@IsOptional()
	@IsEnum(EEmployeePositionChangeType)
	type?: EEmployeePositionChangeType;

	@ApiPropertyOptional({
		description: "Filter by metadata.source, e.g. csv-upload",
	})
	@IsOptional()
	@IsString()
	metadataSource?: string;

	@ApiPropertyOptional({
		description: "Filter by metadata.batchId from a CSV upload batch",
	})
	@IsOptional()
	@IsUUID()
	batchId?: string;
}

/** Filters the pending batches created by CSV employee uploads/associations. */
export class PendingEmployeePositionChangeRequestBatchesQueryDto {
	@ApiPropertyOptional()
	@IsOptional()
	@IsUUID()
	unitId?: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsUUID()
	organizationId?: string;

	@ApiPropertyOptional({ enum: EEmployeePositionChangeType })
	@IsOptional()
	@IsEnum(EEmployeePositionChangeType)
	type?: EEmployeePositionChangeType;

	@ApiPropertyOptional({
		description: "Filter by metadata.source, e.g. csv-upload or csv-associate",
	})
	@IsOptional()
	@IsString()
	metadataSource?: string;
}

export class EmployeePositionChangeRequestQueryDto extends QueryParamsDto<EmployeePositionChangeRequest> {
	@ApiPropertyOptional({ enum: EEmployeePositionChangeStatus })
	@IsOptional()
	@IsEnum(EEmployeePositionChangeStatus)
	status?: EEmployeePositionChangeStatus;

	@ApiPropertyOptional({ enum: EEmployeePositionChangeType })
	@IsOptional()
	@IsEnum(EEmployeePositionChangeType)
	type?: EEmployeePositionChangeType;

	@ApiPropertyOptional()
	@IsOptional()
	@IsUUID()
	organizationId?: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsUUID()
	unitId?: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsUUID()
	employeeId?: string;
}

export type TCreateChangeRequestInput = {
	type: EEmployeePositionChangeType;
	employeeId: string;
	toPositionId?: string;
	fromPositionId?: string;
	fromEmployeePositionId?: string;
	unitId: string;
	organizationId: string;
	requestedByUserId: string;
	requestReason?: string;
	metadata?: Record<string, unknown>;
};
