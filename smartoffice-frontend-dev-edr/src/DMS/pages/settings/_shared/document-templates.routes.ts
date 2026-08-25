export function buildDocumentTemplatesListUrl() {
	return '/dms/settings/document-templates'
}

export function buildDocumentTemplatesCreateUrl() {
	return '/dms/settings/document-templates/new'
}

export function buildDocumentTemplatesDetailsUrl(id: string | number) {
	return `/dms/settings/document-templates/${id}`
}
