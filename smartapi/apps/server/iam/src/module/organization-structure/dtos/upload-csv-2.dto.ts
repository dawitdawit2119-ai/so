import { ApiProperty } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import {
	IsArray,
	IsEmail,
	IsNotEmpty,
	IsOptional,
	IsPhoneNumber,
	IsString,
	IsUUID,
	ValidateNested,
} from "class-validator";
import { standardizePhoneNumber } from "src/util/phone-number";
import { PositionIsValid } from "../decorators/position-is-valid.decorator";
import { PositionTypeIsValid } from "../decorators/position-type-is-valid.decorator";

export class UploadPositionsDto {
	@ApiProperty({
		description: "The English name of the position",
		example: "Manager",
	})
	@IsString()
	@IsNotEmpty()
	Position: string;

	@ApiProperty({
		description: "The Amharic name of the position",
		example: "ማኔጀር",
	})
	@IsString()
	@IsNotEmpty()
	AmharicPosition: string;

	@ApiProperty({
		description: "The position this one reports to (optional)",
		example: "CEO",
		required: false,
	})
	@IsOptional()
	@IsString()
	ReportsTo?: string;

	@ApiProperty({
		description: "The position type",
		example: "Deputy",
		required: false,
	})
	@IsOptional()
	@IsString()
	@PositionTypeIsValid()
	PositionType?: string;

	@IsOptional()
	__positionTypes?: string[];
}

export class UploadUsersDto {
	@ApiProperty({
		description: "User's first name in English",
		example: "John",
	})
	@IsString()
	@IsNotEmpty()
	EnglishFirstName: string;

	@ApiProperty({
		description: "User's first name in Amharic",
		example: "ጆን",
	})
	@IsString()
	@IsNotEmpty()
	AmharicFirstName: string;

	@ApiProperty({
		description: "User's last name in Amharic",
		example: "ዶ",
	})
	@IsString()
	@IsNotEmpty()
	AmharicLastName: string;

	@ApiProperty({
		description: "User's last name in English",
		example: "Doe",
	})
	@IsString()
	@IsNotEmpty()
	EnglishLastName: string;

	@ApiProperty({
		description: "User's position title (e.g., Manager, CEO)",
		example: "Manager",
	})
	@IsString()
	@IsNotEmpty()
	@PositionIsValid()
	Position: string;

	@ApiProperty({
		description: "User's phone number",
		example: "+251911234567",
	})
	@IsNotEmpty()
	@Transform(({ value }) => standardizePhoneNumber(value))
	PhoneNumber: string;

	@ApiProperty({
		description: "Desired username for login",
		example: "johndoe",
	})
	@IsString()
	@IsNotEmpty()
	@Transform(({ value }) =>
		typeof value === "string" ? value.replace(/\s+/g, "").toLowerCase() : value,
	)
	Username: string;

	@ApiProperty({
		description: "User's email address",
		example: "johndoe@example.com",
	})
	@IsEmail()
	@IsNotEmpty()
	@Transform(({ value }) =>
		typeof value === "string" ? value.toLowerCase() : value,
	)
	Email: string;

	@IsOptional()
	__positions?: string[];
}

export class BulkCreateUsersAndPositionsDto {
	@ApiProperty({ example: "unit-123" })
	@IsUUID()
	@IsNotEmpty()
	unitId: string;

	@ApiProperty({ type: [UploadPositionsDto] })
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => UploadPositionsDto)
	positions: UploadPositionsDto[];

	@ApiProperty({ type: [UploadUsersDto] })
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => UploadUsersDto)
	users: UploadUsersDto[];
}

export class BulkUpsertPositionsDto {
	@ApiProperty({ example: "unit-123" })
	@IsUUID()
	@IsNotEmpty()
	unitId: string;

	@ApiProperty({ type: [UploadPositionsDto] })
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => UploadPositionsDto)
	positions: UploadPositionsDto[];
}

export class ExportUsersAndPositionsDto {
	positions: UploadPositionsDto[];
	users: UploadUsersDto[];
}
