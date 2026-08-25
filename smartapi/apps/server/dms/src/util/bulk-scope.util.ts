export const MAX_BULK_ITEMS = 50;

export type BulkScopeItem = {
	documentId?: string;
	folderId?: string;
};

export type BulkScopeInput = {
	documentIds?: string[];
	folderIds?: string[];
};

export type FolderBulkScopeInput = {
	folderIds?: unknown;
	folderId?: unknown;
};

/** Coerce a single UUID string or string array into a deduplicated list. */
export function mergeUniqueIds(value: unknown): string[] | undefined {
	const merged: string[] = [];

	if (typeof value === "string" && value.trim()) {
		merged.push(value.trim());
	} else if (Array.isArray(value)) {
		for (const item of value) {
			if (typeof item === "string" && item.trim()) {
				merged.push(item.trim());
			}
		}
	}

	return merged.length > 0 ? [...new Set(merged)] : undefined;
}

/** Merge plural `documentIds` and legacy singular `documentId`. */
export function mergeDocumentIds(input: {
	documentIds?: unknown;
	documentId?: unknown;
}): string[] | undefined {
	const fromPlural = mergeUniqueIds(input.documentIds);
	const fromSingular = mergeUniqueIds(input.documentId);
	const merged = [...new Set([...(fromPlural ?? []), ...(fromSingular ?? [])])];
	return merged.length > 0 ? merged : undefined;
}

/** Merge plural `folderIds` and legacy singular `folderId`. */
export function mergeFolderIds(input: {
	folderIds?: unknown;
	folderId?: unknown;
}): string[] | undefined {
	const fromPlural = mergeUniqueIds(input.folderIds);
	const fromSingular = mergeUniqueIds(input.folderId);
	const merged = [...new Set([...(fromPlural ?? []), ...(fromSingular ?? [])])];
	return merged.length > 0 ? merged : undefined;
}

export function normalizeScopeIds(ids?: string[]): string[] {
	return [
		...new Set(
			(ids ?? [])
				.filter((id) => typeof id === "string")
				.map((id) => id.trim())
				.filter((id) => id.length > 0),
		),
	];
}

/** Flatten validated bulk scope input into per-item scopes. */
export function toBulkScopes(input: BulkScopeInput): BulkScopeItem[] {
	const documentIds = normalizeScopeIds(input.documentIds);
	const folderIds = normalizeScopeIds(input.folderIds);

	return [
		...documentIds.map((documentId) => ({ documentId })),
		...folderIds.map((folderId) => ({ folderId })),
	];
}

/** Return validated folder IDs for folder-only bulk operations. */
export function toFolderIds(input?: string[] | FolderBulkScopeInput): string[] {
	if (Array.isArray(input)) {
		return normalizeScopeIds(input);
	}

	return normalizeScopeIds(mergeFolderIds(input ?? {}));
}

export type BulkTransferInput = {
	destinationFolderId?: string | null;
	parentId?: string | null;
};

/** Resolve destination folder from either field name (parentId is legacy). */
export function getDestinationFolderId(
	input: BulkTransferInput,
): string | null {
	const id = input.destinationFolderId ?? input.parentId;
	return id ?? null;
}

/** Normalize legacy singular ID fields before validation. */
export function normalizeBulkScopeInput<T extends object>(input: T): T {
	const scope = input as T & {
		documentIds?: unknown;
		documentId?: unknown;
		folderIds?: unknown;
		folderId?: unknown;
	};
	const documentIds = mergeDocumentIds(scope);
	const folderIds = mergeFolderIds(scope);

	return {
		...input,
		...(documentIds ? { documentIds } : {}),
		...(folderIds ? { folderIds } : {}),
	};
}

/** Normalize legacy folderId / parentId field names before validation. */
export function normalizeFolderBulkInput<T extends object>(input: T): T {
	const scope = input as T & {
		destinationFolderId?: string | null;
		parentId?: string | null;
	};
	const normalized = normalizeBulkScopeInput(input);
	const destinationFolderId =
		scope.destinationFolderId ?? scope.parentId ?? undefined;

	return {
		...normalized,
		...(destinationFolderId !== undefined ? { destinationFolderId } : {}),
	};
}
