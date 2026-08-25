import { DmsErrors } from "./dms-errors";

describe("DmsErrors", () => {
	const SNAKE_CASE = /^[a-z][a-z_]+$/;

	it("should have no snake_case error codes as string values", () => {
		for (const [key, value] of Object.entries(DmsErrors)) {
			if (typeof value === "string") {
				expect(value).not.toMatch(SNAKE_CASE);
			}
		}
	});

	it("every string constant should be a proper English sentence", () => {
		const violations: string[] = [];

		for (const [key, value] of Object.entries(DmsErrors)) {
			if (typeof value !== "string") continue;
			if (!/^[A-Z]/.test(value)) {
				violations.push(
					`DmsErrors.${key} should start with a capital letter, got: "${value.substring(0, 30)}..."`,
				);
			}
			if (!value.endsWith(".")) {
				violations.push(
					`DmsErrors.${key} should end with a period, got: "...${value.substring(value.length - 10)}"`,
				);
			}
		}

		expect(violations).toEqual([]);
	});

	it("UNRESOLVED_POSITIONS should be a function returning a human-readable sentence", () => {
		const ids = ["pos-1", "pos-2"];
		const msg = DmsErrors.UNRESOLVED_POSITIONS(ids);
		expect(typeof msg).toBe("string");
		expect(msg).toContain("pos-1");
		expect(msg).toContain("pos-2");
		expect(msg).not.toMatch(SNAKE_CASE);
	});

	it("should cover all required error scenarios", () => {
		const required = [
			"DOCUMENT_NOT_FOUND",
			"FOLDER_NOT_FOUND",
			"NOT_COLLABORATOR",
			"NOT_DOCUMENT_OWNER",
			"VERSION_NOT_FOUND",
			"PERMISSION_EDIT_REQUIRED",
			"STORAGE_QUOTA_EXCEEDED",
			"BULK_DOWNLOAD_LIMIT",
			"ORG_STORAGE_LIMIT_NOT_FOUND",
			"UNIT_STORAGE_LIMIT_NOT_FOUND",
			"POSITION_STORAGE_LIMIT_NOT_FOUND",
			"FILE_REQUIRED",
			"TEXT_REQUIRED",
		] as const;

		for (const key of required) {
			expect(DmsErrors).toHaveProperty(key);
		}
	});
});
