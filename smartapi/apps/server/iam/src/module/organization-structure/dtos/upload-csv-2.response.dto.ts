import { ApiProperty } from "@nestjs/swagger";
import { Expose, Type } from "class-transformer";

export class CreatedPositionResponseDto {
	@ApiProperty({ example: "unit-key/manager" })
	@Expose()
	key: string;

	@ApiProperty({ example: "Manager" })
	@Expose()
	Position: string;

	@ApiProperty({ example: "ማኔጀር" })
	@Expose()
	AmharicPosition: string;

	@ApiProperty({ example: "CEO", required: false })
	@Expose()
	ReportsTo?: string;

	@ApiProperty({ example: "Deputy", required: false })
	@Expose()
	PositionType?: string;
}

export class CreatedUserResponseDto {
	@ApiProperty({ example: "John" })
	@Expose()
	EnglishFirstName: string;

	@ApiProperty({ example: "ጆን" })
	@Expose()
	AmharicFirstName: string;

	@ApiProperty({ example: "Doe" })
	@Expose()
	EnglishLastName: string;

	@ApiProperty({ example: "ዶ" })
	@Expose()
	AmharicLastName: string;

	@ApiProperty({ example: "Manager" })
	@Expose()
	Position: string;

	@ApiProperty({ example: "+251911234567" })
	@Expose()
	PhoneNumber: string;

	@ApiProperty({ example: "johndoe" })
	@Expose()
	Username: string;

	@ApiProperty({ example: "johndoe@example.com" })
	@Expose()
	Email: string;
}

export class BulkCreateUsersAndPositionsResponseDto {
	@ApiProperty({ type: [CreatedPositionResponseDto] })
	@Expose()
	@Type(() => CreatedPositionResponseDto)
	positions: CreatedPositionResponseDto[];

	@ApiProperty({ type: [CreatedUserResponseDto] })
	@Expose()
	@Type(() => CreatedUserResponseDto)
	users: CreatedUserResponseDto[];
}
