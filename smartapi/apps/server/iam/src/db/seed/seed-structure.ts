import { v4 as uuidv4 } from "uuid";

interface RawItem {
	Name: string;
	Path: string;
	Level: number;
	Guid: string;
}

interface LocaleValidationDto {
	am: string;
	en?: string;
}

interface Unit {
	id: string;
	name: LocaleValidationDto;
	key: string;
	organizationId: string;
}

interface Position {
	id: string;
	name: LocaleValidationDto;
	key: string;
	parentPositionId: string | null;
}

export function migrateBoleData(data: RawItem[], organizationId: string) {
	const units: Unit[] = [];
	const positions: Position[] = [];

	const pathToIdMap = new Map<string, string>(); // for parent-child relationship

	for (const item of data) {
		const pathParts = item.Path.split("~");
		const key = pathParts[pathParts.length - 1];

		if (item.Level === 3) {
			const unit: Unit = {
				id: uuidv4(),
				name: { am: item.Name },
				key,
				organizationId,
			};
			units.push(unit);
		}

		if (item.Level > 3) {
			const currentPath = item.Path;
			const parentPath = pathParts.slice(0, -1).join("~");
			const parentId = pathToIdMap.get(parentPath) ?? null;

			const positionId = uuidv4();
			const position: Position = {
				id: positionId,
				name: { am: item.Name },
				key,
				parentPositionId: parentId,
			};

			pathToIdMap.set(currentPath, positionId);
			positions.push(position);
		}
	}

	return { units, positions };
}
