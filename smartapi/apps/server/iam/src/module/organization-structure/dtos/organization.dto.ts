import { Organization } from "@/so/entities/iam/organization-structure/organization.entity";
import { Unit } from "@/so/entities/iam/organization-structure/unit.entity";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import {
	IsBoolean,
	IsNotEmpty,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from "class-validator";
import { standardizePhoneNumber } from "src/util/phone-number";

export class OrganizationDto {
	@ApiProperty({
		type: LocaleValidationDto,
		description: "Localized name of the organization",
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({ description: "Unique organization key" })
	@IsString()
	key: string;

	@ApiProperty({
		description: "Foreign key to organization type",
		required: false,
	})
	@IsOptional()
	@IsString()
	organizationTypeId?: string;

	@ApiProperty({
		description: "Indicates if the organization is a government organization",
		required: false,
	})
	@IsOptional()
	@IsBoolean()
	isGovernmentOrganization?: boolean;

	@ApiProperty({
		description: "Parent to the organization ",
		required: false,
	})
	@IsOptional()
	@IsString()
	parentId?: string;

	isSuperAdmin?: boolean;
}

export class CreateOrganizationAdminDto {
	@ApiProperty()
	@IsNotEmpty()
	@IsString()
	organizationId: string;

	@ApiProperty()
	@IsNotEmpty()
	@Transform(({ value }) =>
		typeof value === "string" ? value.replace(/\s+/g, "").toLowerCase() : value,
	)
	username: string;

	@ApiProperty()
	@IsNotEmpty()
	@IsString()
	@Transform(({ value }) => standardizePhoneNumber(value))
	phoneNumber: string;

	@ApiProperty()
	@IsNotEmpty()
	@Transform(({ value }) =>
		typeof value === "string" ? value.replace(/\s+/g, "").toLowerCase() : value,
	)
	email: string;

	@ApiProperty({ type: LocaleValidationDto })
	@IsNotEmpty()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;
}

export interface OrganizationHierarchy
	extends Omit<
			Partial<Organization>,
			"configuration" | "globalConfiguration" | "settings"
		>,
		Omit<Partial<Unit>, "configuration" | "globalConfiguration" | "settings"> {
	configuration?: Organization["configuration"] | Unit["configuration"];
	hierarchyType: "unit" | "organization";
	children: OrganizationHierarchy[];
	checked: boolean;
	globalConfiguration?:
		| Organization["globalConfiguration"]
		| Unit["globalConfiguration"];
	settings?: Organization["settings"] | Unit["settings"];
}
