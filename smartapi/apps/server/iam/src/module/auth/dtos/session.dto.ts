import { IsUUID } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class BulkRevokeSessionsDto {
	@ApiProperty()
	@IsUUID(4, { each: true })
	sessionIds: string[];
}
