import {
	Repository,
	FindOptionsWhere,
	ObjectLiteral,
	DeepPartial,
} from "typeorm";

export const safeSave = async <T extends ObjectLiteral>(
	repo: Repository<T>,
	conditions: FindOptionsWhere<T>,
	patch: DeepPartial<T>,
	withError = false,
): Promise<T | T[] | undefined> => {
	const entity = await repo.findBy(conditions);

	if (!entity || entity.length === 0) {
		if (withError) {
			throw new Error("Entity not found for update");
		}
		return;
	}

	const updatedEntities = entity.map((e) => repo.merge(e, patch));

	return await repo.save(updatedEntities);
};

export type SafeUpdateResult = {
	affected: number;
	raw: unknown[];
	generatedMaps: unknown[];
};

export const safeSaveUpdateResult = async <T extends ObjectLiteral>(
	repo: Repository<T>,
	conditions: FindOptionsWhere<T>,
	patch: DeepPartial<T>,
): Promise<SafeUpdateResult> => {
	const saved = await safeSave(repo, conditions, patch);

	if (!saved) {
		return { affected: 0, raw: [], generatedMaps: [] };
	}

	return {
		affected: Array.isArray(saved) ? saved.length : 1,
		raw: [],
		generatedMaps: [],
	};
};

export const safeRemove = async <T extends ObjectLiteral>(
	repo: Repository<T>,
	conditions: FindOptionsWhere<T>,
	withError = false,
): Promise<T | T[] | undefined> => {
	const entity = await repo.findBy(conditions);

	if (!entity || entity.length === 0) {
		if (withError) {
			throw new Error("Entity not found for remove");
		}
		return;
	}

	return await repo.remove(entity);
};

export type SafeDeleteResult = {
	affected: number;
	raw: unknown[];
};

export const safeRemoveUpdateResult = async <T extends ObjectLiteral>(
	repo: Repository<T>,
	conditions: FindOptionsWhere<T>,
): Promise<SafeDeleteResult> => {
	const removed = await safeRemove(repo, conditions);

	if (!removed) {
		return { affected: 0, raw: [] };
	}

	return {
		affected: Array.isArray(removed) ? removed.length : 1,
		raw: [],
	};
};

export const safeSoftRemove = async <T extends ObjectLiteral>(
	repo: Repository<T>,
	conditions: FindOptionsWhere<T>,
	withError = false,
): Promise<T | T[] | undefined> => {
	const entity = await repo.findBy(conditions);

	if (!entity || entity.length === 0) {
		if (withError) {
			throw new Error("Entity not found for soft remove");
		}
		return;
	}

	return await repo.softRemove(entity);
};

export const safeSoftRemoveUpdateResult = async <T extends ObjectLiteral>(
	repo: Repository<T>,
	conditions: FindOptionsWhere<T>,
	withError = false,
): Promise<SafeDeleteResult> => {
	const removed = await safeSoftRemove(repo, conditions, withError);

	if (!removed || (Array.isArray(removed) && removed.length === 0)) {
		if (withError) {
			throw new Error("Soft remove failed");
		}
	}

	if (!removed) {
		return { affected: 0, raw: [] };
	}

	return {
		affected: Array.isArray(removed) ? removed.length : 1,
		raw: [],
	};
};

export const safeRestore = async <T extends ObjectLiteral>(
	repo: Repository<T>,
	conditions: FindOptionsWhere<T>,
	withError = false,
): Promise<any> => {
	const entity = await repo.find({ where: conditions, withDeleted: true });

	if (!entity || (Array.isArray(entity) && entity.length === 0)) {
		if (withError) {
			throw new Error("Entity not found for restore");
		}
		return;
	}

	return await repo.recover(entity);
};

export type SafeRestoreResult = {
	affected: number;
	raw: unknown[];
};

export const safeRestoreUpdateResult = async <T extends ObjectLiteral>(
	repo: Repository<T>,
	conditions: FindOptionsWhere<T>,
	withError = false,
): Promise<SafeRestoreResult> => {
	const restored = await safeRestore(repo, conditions, withError);

	if (!restored || (Array.isArray(restored) && restored.length === 0)) {
		if (withError) {
			throw new Error("Restore failed");
		}
	}

	if (!restored) {
		return { affected: 0, raw: [] };
	}

	return {
		affected: Array.isArray(restored) ? restored.length : 1,
		raw: [],
	};
};
