import { normalizeSortField, resolveSortDirection } from "./dms-query.util";

describe("dms-query.util", () => {
	describe("resolveSortDirection", () => {
		it("reads direction from orderBy object (QueryParams parser shape)", () => {
			expect(resolveSortDirection({ direction: "DESC", nulls: "LAST" })).toBe(
				"DESC",
			);
		});

		it("accepts plain ASC/DESC strings", () => {
			expect(resolveSortDirection("desc")).toBe("DESC");
			expect(resolveSortDirection("ASC")).toBe("ASC");
		});

		it("defaults to ASC for unknown shapes", () => {
			expect(resolveSortDirection(undefined)).toBe("ASC");
		});
	});

	describe("normalizeSortField", () => {
		it("maps updated_at to updatedAt for folder entity columns", () => {
			expect(normalizeSortField("updated_at")).toBe("updatedAt");
		});
	});
});
