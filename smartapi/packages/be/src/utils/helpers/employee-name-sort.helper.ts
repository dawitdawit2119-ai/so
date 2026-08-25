export function buildEmployeeNameSortSql(
	localeKey: "en" | "am",
	employeeAlias = "employee",
	userAlias = "user",
): string {
	return `COALESCE(NULLIF("${employeeAlias}"."name"->>'${localeKey}', ''), NULLIF("${userAlias}"."name"->>'${localeKey}', ''), '')`;
}
