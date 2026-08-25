import { DataSource } from "typeorm";

export const getAllColumnsForSelect = (input, dataSource: DataSource) => {
	const columns = dataSource.getMetadata(input).columns;
	const select: Record<string, boolean> = {};
	for (const column of columns) {
		select[column.propertyName] = true;
	}
	return select;
};
