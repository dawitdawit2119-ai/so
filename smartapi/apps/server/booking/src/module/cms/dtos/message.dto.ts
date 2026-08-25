import { ApiProperty } from "@nestjs/swagger";
import {
	IsBoolean,
	IsEmail,
	IsOptional,
	IsString,
	IsUUID,
} from "class-validator";

export class CreateMessageDto {
	@ApiProperty({ example: "John Doe" })
	@IsString()
	fullName: string;

	@ApiProperty({ example: "john.doe@example.com" })
	@IsEmail()
	emailAddress: string;

	@ApiProperty({})
	@IsString()
	subject: string;

	@ApiProperty({})
	@IsString()
	message: string;

	@ApiProperty({ example: true })
	@IsBoolean()
	subscribe: boolean;
}

export class UpdateMessageDto {
	@ApiProperty({ example: "John Doe", required: false })
	@IsString()
	@IsOptional()
	fullName?: string;

	@ApiProperty({ example: "john.doe@example.com", required: false })
	@IsEmail()
	@IsOptional()
	emailAddress?: string;

	@ApiProperty({ example: "Inquiry about services", required: false })
	@IsString()
	@IsOptional()
	subject?: string;

	@ApiProperty({
		example: "Hello, I would like to know more about...",
		required: false,
	})
	@IsString()
	@IsOptional()
	message?: string;

	@ApiProperty({ example: true, required: false })
	@IsBoolean()
	@IsOptional()
	subscribe?: boolean;
}
