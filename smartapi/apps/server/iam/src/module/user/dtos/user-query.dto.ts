import { IsString, IsOptional, IsEnum } from "class-validator";
import { ApiPropertyOptional } from "@nestjs/swagger";
import { applyDecorators } from "@nestjs/common";
import { ApiQuery } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { EUserStatus, EUserType } from "@/so/utils/enums/user.enum";
import { standardizePhoneNumber } from "src/util/phone-number";
import { normalizeUserTypes } from "src/util/user-type";

export class UserQueryParamsDto {
	@ApiPropertyOptional({ enum: EUserType, isArray: true })
	@Transform(({ value }) => normalizeUserTypes(value), { toClassOnly: true })
	@IsEnum(EUserType, { each: true })
	@IsOptional()
	userType?: EUserType[];

	@ApiPropertyOptional({ enum: EUserStatus, type: "string" })
	@IsEnum(EUserStatus)
	@IsOptional()
	userStatus?: EUserStatus;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	name?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	email?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	username?: string;

	@ApiPropertyOptional()
	@IsString()
	@Transform(({ value }) => standardizePhoneNumber(value))
	@IsOptional()
	phoneNumber?: string;
}

export function UserPaginationQuery() {
	return applyDecorators(
		ApiQuery({ name: "letterNumber", required: false }),
		ApiQuery({ name: "referenceNumber", required: false }),
		ApiQuery({ name: "subject", required: false }),
		// ApiQuery({ name: "receiverPosition", required: false }),
		// ApiQuery({ name: "receiverEmployee", required: false }),
		// ApiQuery({ name: "initiator", required: false }),
	);
}
