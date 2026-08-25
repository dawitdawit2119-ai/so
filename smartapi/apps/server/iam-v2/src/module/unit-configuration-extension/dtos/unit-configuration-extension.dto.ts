import { ApiProperty } from "@nestjs/swagger";
import { UnitConfigurationDto } from "@tria-plc/iamapi-common/module/organization-structure/dtos/unit-configuration.dto";
import { IsBoolean, IsOptional, IsString } from "class-validator";

export class UnitConfigurationExtensionDto extends UnitConfigurationDto {
	@ApiProperty({
		description: "Allow the receivers list to have multiple columns",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	canReceiversListHaveMultipleColumn?: boolean;

	@ApiProperty({
		description:
			"When true, incoming records are always sorted by updated date; when false, the orderBy query parameter is used.",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	sortIncomingRecordsWithUpdateOrder?: boolean;

	@ApiProperty({
		description: "Default language used when creating records for this unit",
		required: false,
	})
	@IsOptional()
	@IsString()
	defaultRecordLanguage?: string;
}
