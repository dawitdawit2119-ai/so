import { HttpStatus } from "@nestjs/common";

export function toSentenceCase(snake: string): string {
	return snake.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

const UNIQUE_COLUMN_LABELS: Record<string, string> = {
	username: "username",
	email: "email",
	phone_number: "phone number",
	tin_number: "TIN number",
	license_no: "license number",
	sharepoint_id: "SharePoint ID",
	user_id: "user",
};

function friendlyUniqueColumn(column: string): string {
	const normalized = column.replace(/"/g, "").trim().toLowerCase();
	return UNIQUE_COLUMN_LABELS[normalized] ?? toSentenceCase(normalized);
}

export function parseUniqueViolation(detail?: string | null): {
	column: string;
	value: string;
	fieldLabel: string;
} | null {
	const match = detail?.match(/\((.*?)\)=\((.*?)\)/);
	if (!match) {
		return null;
	}
	const column = (match[1] ?? "field").replace(/"/g, "").trim();
	const value = (match[2] ?? "").replace(/^'|'$/g, "").trim() || "this value";
	return {
		column: column.toLowerCase(),
		value,
		fieldLabel: friendlyUniqueColumn(column),
	};
}

export function handlePostgresError(driverError: any): {
	message: string;
	stack?: string;
	status: HttpStatus;
} {
	const code = driverError?.code;
	const detail = driverError?.detail as string;

	switch (code) {
		// Unique constraint violation
		case "23505": {
			const parsed = parseUniqueViolation(detail);
			const field = parsed?.fieldLabel ?? "field";
			const value = parsed?.value ?? "this value";
			return {
				message: `The ${field} "${value}" is already registered. Please choose a different ${field}.`,
				status: HttpStatus.BAD_REQUEST,
			};
		}

		// Foreign key violation
		case "23503": {
			const match = detail?.match(
				/Key \((.*?)\)=\((.*?)\) is not present in table "(.*?)"/,
			);
			const referencedTable = match?.[3] ?? "referenced entity";
			const friendlyEntity = toSentenceCase(referencedTable).replace(/s$/, "");
			return {
				message: `The specified ${friendlyEntity} does not exist. Please provide a valid ${friendlyEntity}.`,
				status: HttpStatus.BAD_REQUEST,
			};
		}

		// Not-null constraint violation
		case "23502": {
			const column = driverError?.column ?? "field";
			return {
				message: `The field "${toSentenceCase(column)}" is required and cannot be empty.`,
				status: HttpStatus.BAD_REQUEST,
			};
		}

		// Check constraint violation
		case "23514": {
			const constraint = driverError?.constraint ?? "a field";
			return {
				message: `The value provided for "${toSentenceCase(constraint)}" is not allowed.`,
				status: HttpStatus.BAD_REQUEST,
			};
		}

		// Generic integrity constraint
		case "23000": {
			return {
				message:
					"The data you submitted conflicts with existing records. Please review your input.",
				status: HttpStatus.BAD_REQUEST,
			};
		}

		// Invalid UUID or number format
		case "22P02": {
			return {
				message: "One of the values provided is in an invalid format.",
				status: HttpStatus.BAD_REQUEST,
			};
		}

		// String too long
		case "22001": {
			const column = driverError?.column ?? "a field";
			return {
				message: `The value entered for "${toSentenceCase(column)}" is too long.`,
				status: HttpStatus.BAD_REQUEST,
			};
		}

		// Connection errors
		case "08006":
		case "08001":
		case "08004": {
			return {
				message:
					"We are unable to connect to the database right now. Please try again later.",
				status: HttpStatus.SERVICE_UNAVAILABLE,
			};
		}

		default:
			return {
				message:
					"An unexpected database error occurred. Please try again or contact support.",
				status: HttpStatus.INTERNAL_SERVER_ERROR,
				stack: driverError?.stack || "",
			};
	}
}
