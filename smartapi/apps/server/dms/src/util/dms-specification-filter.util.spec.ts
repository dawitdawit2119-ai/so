import {
	FilterLogic,
	FilterOperator,
} from "src/util/dms-specification-filter.types";
import type { FilterSpecificationDto } from "src/module/document/dtos/specification-filter.dto";
import {
	buildSpecificationSql,
	specificationRequiresDocumentsOnly,
} from "./dms-specification-filter.util";

describe("dms-specification-filter.util", () => {
	it("builds AND conditions for folder context", () => {
		const params: unknown[] = ["user-1"];
		const spec: FilterSpecificationDto = {
			logic: FilterLogic.AND,
			conditions: [
				{ field: "slug", operator: FilterOperator.CONTAINS, value: "draft" },
				{
					field: "createdAt",
					operator: FilterOperator.GTE,
					value: "2024-01-01",
				},
			],
		};

		const sql = buildSpecificationSql(spec, "folder", params);
		expect(sql).toContain("f.slug ILIKE");
		expect(sql).toContain("f.created_at >=");
		expect(sql).toContain(" AND ");
		expect(params).toHaveLength(3);
	});

	it("builds nested OR groups for document context", () => {
		const params: unknown[] = [];
		const spec: FilterSpecificationDto = {
			logic: FilterLogic.AND,
			groups: [
				{
					logic: FilterLogic.OR,
					conditions: [
						{
							field: "documentType",
							operator: FilterOperator.EQ,
							value: "WORD",
						},
						{
							field: "documentType",
							operator: FilterOperator.EQ,
							value: "PDF",
						},
					],
				},
			],
		};

		const sql = buildSpecificationSql(spec, "document", params);
		expect(sql).toContain(" OR ");
		expect(sql).toContain("d.document_type =");
	});

	it("detects document-only specifications", () => {
		expect(
			specificationRequiresDocumentsOnly({
				conditions: [
					{ field: "type", operator: FilterOperator.EQ, value: "document" },
				],
			}),
		).toBe(true);

		expect(
			specificationRequiresDocumentsOnly({
				logic: FilterLogic.OR,
				conditions: [
					{ field: "type", operator: FilterOperator.EQ, value: "document" },
					{ field: "type", operator: FilterOperator.EQ, value: "folder" },
				],
			}),
		).toBe(false);
	});

	it("excludes folders for document-only fields", () => {
		const params: unknown[] = [];
		const sql = buildSpecificationSql(
			{
				conditions: [
					{
						field: "documentType",
						operator: FilterOperator.EQ,
						value: "SLIDE",
					},
				],
			},
			"folder",
			params,
		);
		expect(sql).toBe("1=0");
	});
});
