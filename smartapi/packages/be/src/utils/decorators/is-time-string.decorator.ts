import { applyDecorators } from "@nestjs/common";
import { Matches } from "class-validator";

export function IsTimeString() {
	return applyDecorators(
		Matches(/^([0-1]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/, {
			message: "Value must be a valid time in HH:mm or HH:mm:ss format",
		}),
	);
}
