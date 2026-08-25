import { BadRequestException } from "@nestjs/common";
import parsePhoneNumberFromString, { CountryCode } from "libphonenumber-js";
import { DmsErrors } from "./dms-errors";

export const standardizePhoneNumber = (
	phoneNumber: string,
	defaultCountryCode = "ET",
) => {
	const parsed = parsePhoneNumberFromString(
		phoneNumber,
		defaultCountryCode as CountryCode,
	);
	if (parsed?.isValid()) {
		return parsed.format("E.164"); // Output in +<CountryCode><PhoneNumber>
	}
	throw new BadRequestException(DmsErrors.INVALID_PHONE_NUMBER);
};
