import { BadRequestException } from "@nestjs/common";
import parsePhoneNumberFromString, { CountryCode } from "libphonenumber-js";

export const standardizePhoneNumber = (
	phoneNumber?: string | null,
	defaultCountryCode = "ET",
) => {
	if (!phoneNumber || typeof phoneNumber !== "string") {
		throw new BadRequestException("Invalid or missing phone number");
	}
	const parsed = parsePhoneNumberFromString(
		phoneNumber,
		defaultCountryCode as CountryCode,
	);
	if (parsed?.isValid()) {
		return parsed.format("E.164"); // Output in +<CountryCode><PhoneNumber>
	}
	throw new BadRequestException(`Invalid Phone format: ${phoneNumber}`);
};
