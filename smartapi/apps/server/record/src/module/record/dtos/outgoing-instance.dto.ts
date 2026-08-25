import { ERecordWorkflowAction } from "@/so/utils/types/iam/record.type";
import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsUUID } from "class-validator";

export class OutgoingInstanceDto {
	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	id: string;

	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	recordId: string;
}

export class InstanceActionDto {
	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	instanceId: string;

	@ApiProperty({ enum: ERecordWorkflowAction })
	@IsString()
	action: ERecordWorkflowAction;
}
