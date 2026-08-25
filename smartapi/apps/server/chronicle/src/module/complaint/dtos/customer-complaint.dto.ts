import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsPhoneNumber, IsString } from "class-validator";
import { Type } from "class-transformer";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";

export class CustomerComplaintAccessNumberDto {
	@ApiProperty({
		description: "A valid Access Number",
	})
	@IsString()
	@IsNotEmpty()
	accessNumber: string;
}

export class CreateCustomerComplaintDto {
	@ApiProperty({ description: "Full Name" })
	@IsString()
	fullName: string;

	@ApiProperty({ description: "Phone Number" })
	@IsString()
	@IsPhoneNumber()
	phoneNumber: string;

	@ApiProperty({ description: "Sub city" })
	@IsString()
	subCity: string;

	@ApiProperty({ description: "Woreda" })
	@IsString()
	woreda: string;

	@ApiProperty({ description: "Hourse Number" })
	@IsString()
	houseNumber: string;

	@ApiProperty({ description: "Institution" })
	@IsString()
	institution: string;

	@ApiProperty({ description: "Complaint Place" })
	@IsString()
	complaintPlace: string;

	@ApiProperty({ description: "Complaint Detail" })
	@IsString()
	complaintDetail: string;

	@ApiProperty({ description: "Desired Resolution" })
	@IsString()
	desiredResolution: string;

	@ApiProperty({ type: MinioFileOptions })
	@IsNotEmpty()
	@Type(() => MinioFileOptions)
	fileInfo: MinioFileOptions;
}

export class UpdateCustomerComplaintDto {
	@ApiProperty({ description: "Full Name" })
	@IsString()
	fullName: string;

	@ApiProperty({ description: "Phone Number" })
	@IsString()
	@IsPhoneNumber()
	phoneNumber: string;

	@ApiProperty({ description: "Sub city" })
	@IsString()
	subCity: string;

	@ApiProperty({ description: "Woreda" })
	@IsString()
	woreda: string;

	@ApiProperty({ description: "Hourse Number" })
	@IsString()
	houseNumber: string;

	@ApiProperty({ description: "Institution" })
	@IsString()
	institution: string;

	@ApiProperty({ description: "Complaint Place" })
	@IsString()
	complaintPlace: string;

	@ApiProperty({ description: "Complaint Detail" })
	@IsString()
	complaintDetail: string;

	@ApiProperty({ description: "Desired Resolution" })
	@IsString()
	desiredResolution: string;

	@ApiProperty({ type: MinioFileOptions })
	@IsNotEmpty()
	@Type(() => MinioFileOptions)
	fileInfo: MinioFileOptions;
}
