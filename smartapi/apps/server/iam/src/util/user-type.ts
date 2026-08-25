import { EUserType } from "@/so/utils/enums/user.enum";

export function normalizeUserTypes(value: unknown): EUserType[] | undefined {
	if (value === undefined || value === null || value === "") {
		return undefined;
	}

	const values = Array.isArray(value) ? value : [value];
	const userTypes = values
		.flatMap((item) => (typeof item === "string" ? item.split(",") : [item]))
		.map((item) => (typeof item === "string" ? item.trim() : item))
		.filter((item) => item !== "");

	return userTypes.length ? (userTypes as EUserType[]) : undefined;
}
