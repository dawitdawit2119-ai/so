import { ApiProperty } from "@nestjs/swagger";
import {
	IsEmail,
	IsNotEmpty,
	IsOptional,
	IsPhoneNumber,
	IsString,
} from "class-validator";

export class CreateResearcherDto {
	@ApiProperty({ description: "Full Name" })
	@IsString()
	@IsNotEmpty()
	fullName: string;

	@ApiProperty({ description: "Email" })
	@IsEmail()
	@IsOptional()
	email: string;

	@ApiProperty({ description: "Phone" })
	@IsPhoneNumber()
	@IsOptional()
	phone: string;

	@ApiProperty({ description: "Institution" })
	@IsString()
	@IsOptional()
	institution: string;

	@ApiProperty({ description: "Field of Study" })
	@IsString()
	@IsOptional()
	fieldOfStudy: string;
}

export class UpdateResearcherDto {
	@ApiProperty({ description: "Full Name" })
	@IsString()
	@IsNotEmpty()
	fullName: string;

	@ApiProperty({ description: "Email" })
	@IsEmail()
	@IsOptional()
	email: string;

	@ApiProperty({ description: "Phone" })
	@IsPhoneNumber()
	@IsOptional()
	phone: string;

	@ApiProperty({ description: "Institution" })
	@IsString()
	@IsOptional()
	institution: string;

	@ApiProperty({ description: "Field of Study" })
	@IsString()
	@IsOptional()
	fieldOfStudy: string;
}
