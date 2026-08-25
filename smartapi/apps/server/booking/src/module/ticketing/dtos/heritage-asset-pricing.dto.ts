import { ApiProperty } from "@nestjs/swagger";
import {
	IsEnum,
	IsNotEmpty,
	IsNumber,
	IsString,
	IsUUID,
	Min,
	ValidateNested,
} from "class-validator";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { Type } from "class-transformer";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { EHeritageAssetPriceType } from "@/so/utils/enums/ticketing/ticketing.enum";

export class CreateHeritageAssetPricingDto {
	@ApiProperty({ format: "uuid", description: "Heritage Asset" })
	@IsNotEmpty()
	@IsUUID()
	heritageAssetId: string;

	@ApiProperty({ enum: EHeritageAssetPriceType, description: "Price Type" })
	@IsNotEmpty()
	@IsEnum(EHeritageAssetPriceType)
	priceType: EHeritageAssetPriceType;

	@ApiProperty({ description: "Price Type" })
	@IsNotEmpty()
	@IsNumber()
	@Min(0)
	price: number;
}

export class UpdateHeritageAssetPricingDto {
	@ApiProperty({ format: "uuid", description: "Heritage Asset" })
	@IsNotEmpty()
	@IsUUID()
	heritageAssetId: string;

	@ApiProperty({ enum: EHeritageAssetPriceType, description: "Price Type" })
	@IsNotEmpty()
	@IsEnum(EHeritageAssetPriceType)
	priceType: EHeritageAssetPriceType;

	@ApiProperty({ description: "Price" })
	@IsNotEmpty()
	@IsNumber()
	@Min(0)
	price: number;
}
