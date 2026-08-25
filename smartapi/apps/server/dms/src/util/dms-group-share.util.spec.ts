import { DocumentCollaboratorUnit } from "@/so/entities/dms/document/document-collaborator-unit.entity";
import { EDocumentShareScope } from "@/so/modules/only-office/only-office.type";
import {
	getDepartmentPositionId,
	getDepartmentShareUnitId,
	getOrganizationUnitId,
	isDepartmentGroupShare,
	isLegacyUnitGroupShare,
} from "./dms-group-share.util";

function share(
	partial: Partial<DocumentCollaboratorUnit>,
): DocumentCollaboratorUnit {
	return partial as DocumentCollaboratorUnit;
}

describe("dms-group-share.util", () => {
	it("treats explicit unit shares as organization unit shares", () => {
		const row = share({
			shareScope: EDocumentShareScope.UNIT,
			unitId: "unit-1",
			parentUnitId: null,
		});
		expect(isLegacyUnitGroupShare(row)).toBe(true);
		expect(isDepartmentGroupShare(row)).toBe(false);
	});

	it("treats legacy rows with default department scope as unit shares", () => {
		const row = share({
			shareScope: EDocumentShareScope.DEPARTMENT,
			unitId: "unit-1",
			parentUnitId: null,
		});
		expect(isLegacyUnitGroupShare(row)).toBe(true);
		expect(isDepartmentGroupShare(row)).toBe(false);
	});

	it("does not classify department rows as unit shares when parent_unit_id is set", () => {
		const row = share({
			shareScope: EDocumentShareScope.DEPARTMENT,
			unitId: "unit-1",
			parentUnitId: "position-1",
		});
		expect(isLegacyUnitGroupShare(row)).toBe(false);
		expect(isDepartmentGroupShare(row)).toBe(true);
		expect(getOrganizationUnitId(row)).toBeUndefined();
		expect(getDepartmentPositionId(row)).toBe("position-1");
	});

	it("stores department shares with the position unit id for FK safety", () => {
		expect(
			getDepartmentShareUnitId({ id: "position-1", unitId: "unit-1" }),
		).toBe("unit-1");
	});
});
