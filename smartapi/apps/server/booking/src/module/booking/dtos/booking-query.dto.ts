import { IsArray, IsEnum, IsOptional } from "class-validator";
import { ApiPropertyOptional } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import { EBookingStatus } from "@/so/utils/enums/booking/booking.enum";

export class BookingQueryParamsDto {
	@ApiPropertyOptional()
	@Type(() => Date)
	@IsOptional()
	endDateTime?: Date;

	@ApiPropertyOptional()
	@Type(() => Date)
	@IsOptional()
	startDateTime?: Date;
}

export class BookingQueryWithStatusDto {
	@ApiPropertyOptional({ enum: EBookingStatus, isArray: true })
	@IsOptional()
	@IsEnum(EBookingStatus, { each: true })
	@Transform(({ value }) => (typeof value === "string" ? [value] : value), {
		toClassOnly: true,
	})
	statuses?: EBookingStatus[];

	@ApiPropertyOptional({ type: Date })
	@Type(() => Date)
	@IsOptional()
	endDateTime?: Date;

	@ApiPropertyOptional({ type: Date })
	@Type(() => Date)
	@IsOptional()
	startDateTime?: Date;
}
