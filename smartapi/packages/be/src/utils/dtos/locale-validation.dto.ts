import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Expose, Type } from "class-transformer";
import {
	IsNotEmpty,
	IsOptional,
	IsString,
	ValidateNested,
} from "class-validator";

export class LocaleExposeDto {
	@ApiProperty()
	@IsString()
	@Expose()
	am: string;

	@ApiProperty()
	@IsString()
	@Expose()
	en?: string;

	@ApiProperty()
	@IsString()
	@Expose()
	om?: string;

	@ApiProperty()
	@IsString()
	@Expose()
	so?: string;

	@ApiProperty()
	@IsString()
	@Expose()
	aa?: string;
}

export class LocaleValidationDto {
	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	am: string;

	@ApiProperty()
	@IsString()
	@IsOptional()
	en?: string;

	@ApiProperty()
	@IsString()
	@IsOptional()
	om?: string;

	@ApiProperty()
	@IsString()
	@IsOptional()
	so?: string;

	@ApiProperty()
	@IsString()
	@IsOptional()
	aa?: string;
}

/** Optional localized text — empty strings are allowed (e.g. description). */
export class OptionalLocaleValidationDto {
	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	am?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	en?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	om?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	so?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	aa?: string;
}

type LocaleInput = {
	am?: string;
	en?: string;
	om?: string;
	so?: string;
	aa?: string;
};

export function normalizeOptionalLocale(
	value?: LocaleInput | null,
): LocaleValidationDto | undefined {
	if (!value) {
		return undefined;
	}
	const am = value.am?.trim() ?? "";
	const en = value.en?.trim() ?? "";
	if (!am && !en) {
		return undefined;
	}
	return {
		am: am || en,
		en: en || am,
		...(value.om?.trim() && { om: value.om.trim() }),
		...(value.so?.trim() && { so: value.so.trim() }),
		...(value.aa?.trim() && { aa: value.aa.trim() }),
	};
}

export class LocaleArrayValidationDto {
	@ApiProperty()
	@IsString({ each: true })
	@IsNotEmpty()
	am: string[];

	@ApiProperty()
	@IsString({ each: true })
	@IsOptional()
	en?: string[];

	@ApiProperty()
	@IsString({ each: true })
	@IsOptional()
	om?: string[];

	@ApiProperty()
	@IsString({ each: true })
	@IsOptional()
	so?: string[];

	@ApiProperty()
	@IsString({ each: true })
	@IsOptional()
	aa?: string[];
}

class LocaleValueDto {
	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	name: string;

	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	value: string;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	icon?: string;
}

export class LocaleNameValueValidationDto {
	@ApiProperty({ type: LocaleValueDto })
	@ValidateNested()
	@Type(() => LocaleValueDto)
	am: LocaleValueDto;

	@ApiProperty({ type: LocaleValueDto, required: false })
	@ValidateNested()
	@Type(() => LocaleValueDto)
	@IsOptional()
	en?: LocaleValueDto;

	@ApiProperty({ type: LocaleValueDto, required: false })
	@ValidateNested()
	@Type(() => LocaleValueDto)
	@IsOptional()
	om?: LocaleValueDto;

	@ApiProperty({ type: LocaleValueDto, required: false })
	@ValidateNested()
	@Type(() => LocaleValueDto)
	@IsOptional()
	so?: LocaleValueDto;

	@ApiProperty({ type: LocaleValueDto, required: false })
	@ValidateNested()
	@Type(() => LocaleValueDto)
	@IsOptional()
	aa?: LocaleValueDto;
}
