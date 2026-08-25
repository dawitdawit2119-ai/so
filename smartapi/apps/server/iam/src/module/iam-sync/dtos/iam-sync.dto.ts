import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsInt,
	IsNotEmpty,
	IsString,
	Matches,
	Max,
	MaxLength,
	Min,
} from "class-validator";

export class IamSyncDto {
	@ApiProperty({
		description: "PostgreSQL database name for the destination application",
		example: "smart_office_new",
	})
	@IsString()
	@IsNotEmpty()
	@MaxLength(63)
	@Matches(/^[A-Za-z0-9_-]+$/, {
		message:
			"databaseName may only contain letters, numbers, underscores, and hyphens",
	})
	databaseName: string;

	@ApiProperty({
		description: "PostgreSQL host for the destination application",
		example: "192.168.1.20",
	})
	@IsString()
	@IsNotEmpty()
	@MaxLength(253)
	@Matches(/^[A-Za-z0-9][A-Za-z0-9.-]*$/, {
		message: "host must be a hostname or IPv4 address",
	})
	host: string;

	@ApiProperty({
		description: "PostgreSQL port for the destination application",
		example: 5432,
		minimum: 1,
		maximum: 65535,
	})
	@Type(() => Number)
	@IsInt()
	@Min(1)
	@Max(65535)
	port: number;

	@ApiProperty({
		description: "PostgreSQL username for the destination database",
		example: "iam_sync_user",
	})
	@IsString()
	@IsNotEmpty()
	@MaxLength(63)
	username: string;

	@ApiProperty({
		description: "PostgreSQL password for the destination database",
		format: "password",
		writeOnly: true,
	})
	@IsString()
	@IsNotEmpty()
	@MaxLength(1024)
	password: string;
}
