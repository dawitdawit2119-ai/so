import { ApiProperty } from "@nestjs/swagger";
import {
	IsArray,
	IsBoolean,
	IsNotEmpty,
	IsOptional,
	IsUUID,
} from "class-validator";

export class IdParamDto {
	@ApiProperty({
		description: "A valid UUID",
	})
	@IsUUID()
	@IsNotEmpty()
	id: string;
}

export class RemoveFirstsForSecondDto {
	@ApiProperty({
		description: "A valid UUID",
	})
	@IsUUID()
	@IsNotEmpty()
	secondId: string;

	@ApiProperty({
		description: "A valid UUID",
	})
	@IsArray({ each: true })
	@IsUUID("all", { each: true })
	@IsNotEmpty()
	firstsId: string[];
}

export class RemoveSecondsForFirstDto {
	@ApiProperty({
		description: "A valid UUID",
	})
	@IsUUID()
	@IsNotEmpty()
	firstId: string;

	@ApiProperty({
		description: "A valid UUID",
	})
	@IsArray({ each: true })
	@IsUUID("all", { each: true })
	@IsNotEmpty()
	secondIds: string[];
}

export class UploadFileStatusDto {
	// @ApiProperty({
	// 	description: "A valid UUID",
	// })
	// @IsUUID()
	// @IsNotEmpty()
	// id: string;

	// @ApiProperty({
	// 	description: "A valid UUID",
	// })
	// @IsUUID()
	// @IsNotEmpty()
	// parentId: string;

	@ApiProperty({
		description: "Indicates if the file was uploaded successfully",
	})
	@IsNotEmpty()
	@IsBoolean()
	uploadedSuccessfully: boolean;
}
