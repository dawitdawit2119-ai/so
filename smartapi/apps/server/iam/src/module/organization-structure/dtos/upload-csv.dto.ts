import { Type } from "class-transformer";
import {
	IsString,
	IsNotEmpty,
	Length,
	Matches,
	MinLength,
	IsOptional,
	IsArray,
	ArrayMinSize,
	ValidateNested,
} from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class UploadUserDto {
	@ApiProperty({
		description: "Full name in Amharic",
		example: "አቶ ሀኪም መኩነን",
	})
	@IsString()
	@IsNotEmpty({ message: "amharicname is required" })
	@Length(2, 100, {
		message: "amharicname must be between 2 and 100 characters",
	})
	nameAmharic: string;

	@ApiProperty({
		description: "Full name in English",
		example: "Hakim Mekonnen",
	})
	@IsString()
	@IsNotEmpty({ message: "nameEnglish is required" })
	@Length(2, 100, {
		message: "nameEnglish must be between 2 and 100 characters",
	})
	nameEnglish: string;

	@ApiProperty({
		description: "Position title (e.g., Manager, Clerk)",
		example: "Manager",
	})
	@IsString()
	@IsNotEmpty({ message: "Position is required" })
	@Length(2, 50, { message: "Position must be between 2 and 50 characters" })
	position: string;

	@ApiProperty({
		description: "Unique username for login",
		example: "hakim.mekonnen",
	})
	@IsString()
	@IsNotEmpty({ message: "Username is required" })
	@Matches(/^[a-zA-Z0-9._]+$/, {
		message: "Username can only contain letters, numbers, dots and underscores",
	})
	@Length(4, 30, { message: "Username must be between 4 and 30 characters" })
	username: string;

	@ApiProperty({
		description:
			"Strong password (min 8 characters, 1 uppercase, 1 lowercase, 1 digit, 1 special character)",
		example: "StrongP@ssw0rd",
	})
	@IsString()
	@IsNotEmpty({ message: "Password is required" })
	// @MinLength(8, { message: "Password must be at least 8 characters long" })
	// @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).+$/, {
	//   message:
	//     "Password must include uppercase, lowercase, number, and special character",
	// })
	password: string;

	@ApiProperty({
		description: "Hierarchy parent position ID or key (optional)",
		example: "parentPosition~childPosition~grandChildPosition",
		required: false,
	})
	@IsNotEmpty()
	@IsString()
	// @Length(2, 50, {
	//   message: "Hierarchy key must be between 2 and 50 characters",
	// })
	positionHierarchy?: string;

	@ApiProperty({
		description: "Email address (optional)",
		example: "hakim.mekonnen@example.com",
		required: false,
	})
	@IsOptional()
	@IsString()
	@Matches(/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/, {
		message: "Email must be a valid email address",
	})
	email?: string;

	@ApiProperty({
		description: "Phone number (optional, e.g., +251911234567)",
		example: "+251911234567",
		required: false,
	})
	@IsOptional()
	@IsString()
	@Matches(/^\+?\d{9,15}$/, {
		message: "Phone number must be valid and contain 9 to 15 digits",
	})
	phoneNumber?: string;
}

export class UploadUsersDto {
	@ApiProperty({
		description: "Array of users to upload",
		type: [UploadUserDto],
	})
	@IsArray()
	@ArrayMinSize(1, { message: "At least one user must be provided" })
	@ValidateNested({ each: true })
	@Type(() => UploadUserDto)
	users: UploadUserDto[];
}
