/** Whether the user is an active collaborator on the document or an ancestor folder. */
export async function userHasDocumentAccess(
	queryFn: (sql: string, params: unknown[]) => Promise<unknown[]>,
	documentId: string,
	userId: string,
): Promise<boolean> {
	const rows = await queryFn(
		`
		SELECT 1 AS allowed
		FROM dms.documents d
		WHERE d.id = $1
			AND d.deleted_at IS NULL
			AND (
				EXISTS (
					SELECT 1
					FROM dms.document_collaborators c
					WHERE c.document_id = d.id
						AND c.user_id = $2
						AND c.is_active = true
				)
				OR (
					d.folder_id IS NOT NULL
					AND EXISTS (
						WITH RECURSIVE ancestors AS (
							SELECT id, parent_id FROM dms.folders WHERE id = d.folder_id
							UNION ALL
							SELECT f.id, f.parent_id
							FROM dms.folders f
							JOIN ancestors a ON f.id = a.parent_id
						)
						SELECT 1
						FROM ancestors a
						JOIN dms.document_collaborators c
							ON c.folder_id = a.id
							AND c.user_id = $2
							AND c.is_active = true
						LIMIT 1
					)
				)
			)
		LIMIT 1
		`,
		[documentId, userId],
	);
	return rows.length > 0;
}
