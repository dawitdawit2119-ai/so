import { ApiProperty } from "@nestjs/swagger";
import {
	IsEmail,
	IsNotEmpty,
	IsOptional,
	IsPhoneNumber,
} from "class-validator";

export class CreateTicketVisitorDto {
	@ApiProperty({ type: "string", description: "Name" })
	@IsNotEmpty()
	name: string;

	@ApiProperty({
		type: "string",
		description: "Phone Number",
		format: "phonenumber",
	})
	@IsNotEmpty()
	@IsPhoneNumber()
	phoneNumber: string;

	@ApiProperty({ type: "string", description: "Email", format: "email" })
	@IsNotEmpty()
	@IsEmail()
	@IsOptional()
	email: string;

	@ApiProperty({ type: "string", description: "Address" })
	@IsNotEmpty()
	address: string;

	@ApiProperty({ type: "string", description: "FAN" })
	@IsNotEmpty()
	FAN: string;
}

export class UpdateTicketVisitorDto {
	@ApiProperty({ type: "string", description: "Name" })
	@IsNotEmpty()
	name: string;

	@ApiProperty({ type: "string", description: "Phone Number", format: "phone" })
	@IsNotEmpty()
	@IsPhoneNumber()
	phoneNumber: string;

	@ApiProperty({ type: "string", description: "Email", format: "email" })
	@IsNotEmpty()
	@IsEmail()
	@IsOptional()
	email: string;

	@ApiProperty({ type: "string", description: "Address" })
	@IsNotEmpty()
	address: string;

	@ApiProperty({ type: "string", description: "FAN" })
	@IsNotEmpty()
	FAN: string;
}
