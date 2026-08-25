/**
 * Human-readable error messages for the DMS service.
 * Each key maps to a client-friendly description suitable for display in the UI.
 * Use these constants instead of bare string codes so messages stay consistent
 * and can be updated in one place.
 */
export const DmsErrors = {
	// ── Documents ────────────────────────────────────────────────────────────
	DOCUMENT_NOT_FOUND:
		"The document you are looking for does not exist or you do not have access to it.",
	DOCUMENT_NO_VERSIONS:
		"This document has no file content yet. Please upload a file first.",
	FILE_INFO_REQUIRED_FOR_UPLOAD:
		"Please upload a file before creating this type of document.",
	THUMBNAIL_NOT_AVAILABLE:
		"No preview image is available yet. It may still be processing — please try again shortly.",
	DOWNLOAD_NOT_PERMITTED:
		"You do not have permission to download this document. Please contact the document owner.",
	STORAGE_QUOTA_EXCEEDED:
		"You have reached your storage limit. Please free up space or contact your administrator to increase your quota.",
	FILE_TOO_LARGE:
		"The uploaded file exceeds the maximum allowed size of 50 MB.",
	INVALID_FILENAME:
		"The filename contains invalid characters or is too long. Please rename the file and try again.",
	UNSUPPORTED_FILE_TYPE:
		"This file type is not supported. Please upload a recognized document, media, archive, CAD/GIS, email, font, application, code, or 3D model file.",
	DUPLICATE_FILE:
		"An identical file has already been uploaded. No duplicate was created.",
	MISSING_ORGANIZATION_CONTEXT:
		"Your account is not linked to an organization or department. Please contact your administrator.",
	ONLYOFFICE_SAVE_FAILED:
		"We could not save your changes from the document editor. Please try saving again.",
	ONLYOFFICE_SAVE_EMPTY:
		"The editor returned an empty file. Please try saving again.",
	DOCUMENT_LOCKED_FOR_REQUEST_FORM:
		"This form is locked because it was submitted for approval. You can view it but cannot edit it.",
	ONLYOFFICE_TEMPLATE_NOT_FOUND:
		"The blank document template could not be loaded from storage. Please contact your administrator.",
	READ_HISTORY_VIEWER_DENIED:
		"Only the owner or an editor can see who has read this document.",

	// ── Folders ───────────────────────────────────────────────────────────────
	FOLDER_NOT_FOUND:
		"The folder you are looking for does not exist or you do not have access to it.",
	FOLDER_OR_DOCUMENT_NOT_FOUND:
		"The document or folder you are looking for does not exist or you do not have access to it.",
	FOLDER_CIRCULAR_REFERENCE:
		"A folder cannot be moved into one of its own sub-folders. Please choose a different destination.",

	// ── Collaborators ─────────────────────────────────────────────────────────
	NOT_COLLABORATOR:
		"You are not a member of this document. Please ask the owner to share it with you.",
	NOT_DOCUMENT_OWNER: "Only the document owner can manage sharing settings.",
	COLLABORATOR_NOT_FOUND:
		"The person you are trying to update could not be found on this document or folder.",
	UNRESOLVED_POSITIONS: (count = 1) =>
		count === 1
			? "The selected staff member could not be found or is inactive. Please choose someone else."
			: "Some of the selected staff members could not be found or are inactive. Please review your selection and try again.",
	UNIT_NOT_FOUND:
		"The selected organization unit could not be found. Please choose a valid unit.",
	POSITION_NOT_FOUND:
		"The selected department could not be found. Please choose a valid department from the hierarchy.",
	UNIT_SHARE_NOT_FOUND:
		"The unit share you are trying to remove was not found.",
	DEPARTMENT_SHARE_NOT_FOUND:
		"The department share you are trying to remove was not found.",
	UNIT_ORGANIZATION_MISMATCH:
		"The selected organization unit does not belong to the same organization as this item.",
	POSITION_ORGANIZATION_MISMATCH:
		"The selected department does not belong to the same organization as this item.",
	DEPARTMENT_IDS_REQUIRED:
		"Please select at least one department to share with.",
	POSITION_IDS_REQUIRED:
		"Please select at least one position type to share with.",
	POSITION_TYPE_NOT_FOUND:
		"The selected position type could not be found. Please choose a valid position type.",
	POSITION_TYPE_IDS_REQUIRED:
		"Please select at least one position type to share with.",
	POSITION_TYPE_ORGANIZATION_MISMATCH:
		"The selected position type does not belong to the same organization as this item.",
	POSITION_SHARE_NOT_FOUND:
		"The position type share you are trying to remove was not found.",
	POSITION_ALREADY_SHARED:
		"This document is already shared with that position type.",
	DEPARTMENT_UNIT_SHARE_CONFLICT:
		"This document already has a unit-level share for that organization unit. Remove it before sharing with a department in the same unit.",
	DEPARTMENT_ALREADY_SHARED:
		"This document is already shared with that department.",
	UNIT_DEPARTMENT_SHARE_CONFLICT:
		"This document already has a department share in that organization unit. Remove it before sharing with the whole unit.",
	GROUP_MANAGED_SHARE:
		"This share is managed through a unit or department grant. Update permissions on the group share instead.",
	SHARE_NOT_FOUND:
		"The share you are trying to update was not found or you are not the owner.",
	SHARE_UPDATE_FIELDS_REQUIRED:
		"Please choose an access level or download permission to update.",
	OWNER_ROLE_CANNOT_BE_ASSIGNED:
		"The owner role cannot be assigned through sharing. The person who creates the item is automatically the owner.",
	SCOPE_DOCUMENT_OR_FOLDER_REQUIRED:
		"Please specify at least one document or folder ID.",
	SCOPE_FOLDER_REQUIRED: "Please specify at least one folder ID.",

	// ── Document versions ─────────────────────────────────────────────────────
	VERSION_NOT_FOUND: "The requested document version was not found.",
	VERSION_ALREADY_ACTIVE:
		"This version is already the active version of the document.",
	LATEST_VERSION_NOT_FOUND:
		"The current active version of this document could not be found. Please contact support.",
	ONLY_LATEST_VERSION_RENAME: "Only the current active version can be renamed.",

	// ── Permissions ───────────────────────────────────────────────────────────
	PERMISSION_EDIT_REQUIRED:
		"You need Editor or Owner access to perform this action. Please ask the document owner to update your role.",
	PERMISSION_ACTIVATE_REQUIRED:
		"You need Editor or Owner access to activate a version.",

	// ── Bulk operations ───────────────────────────────────────────────────────
	BULK_DOWNLOAD_LIMIT:
		"You can download a maximum of 50 documents at a time. Please reduce your selection and try again.",
	BULK_ITEM_LIMIT:
		"You can process a maximum of 50 documents or folders at a time. Please reduce your selection and try again.",
	TEMPLATE_BULK_CREATE_NOT_ALLOWED:
		"Documents created from a template must be created one at a time, not in bulk.",

	// ── Templates ─────────────────────────────────────────────────────────────
	DOCUMENT_HAS_NO_FILE:
		"This document does not have a file attached. Please upload a file before converting it to a template.",
	FILE_INFO_REQUIRED:
		"File information is required. Please select or upload a file to continue.",
	TEMPLATE_NOT_FOUND:
		"The template you selected could not be found. It may have been removed.",
	TEMPLATE_ALREADY_UPLOADED:
		"This template has already been uploaded and is ready to use.",

	// ── Favourites ────────────────────────────────────────────────────────────
	FAVORITE_ALREADY_EXISTS: "This item is already in your favourites.",

	// ── Notifications ───────────────────────────────────────────────────────────
	NOTIFICATION_NOT_FOUND:
		"This notification could not be found or may have already been removed.",

	// ── Storage limits ────────────────────────────────────────────────────────
	ORG_STORAGE_LIMIT_NOT_FOUND:
		"Your organization's storage configuration could not be found. Please contact your administrator.",
	ORG_STORAGE_LIMIT_EXCEEDED:
		"The storage quota you are trying to allocate exceeds your organization's remaining capacity. Please reduce the amount or contact your administrator.",
	UNIT_STORAGE_LIMIT_NOT_FOUND:
		"Your department's storage configuration could not be found. Please contact your administrator.",
	UNIT_STORAGE_LIMIT_EXCEEDED:
		"The storage quota you are trying to allocate exceeds your department's remaining capacity. Please reduce the amount or contact your administrator.",
	POSITION_STORAGE_LIMIT_NOT_FOUND:
		"The storage configuration for this position could not be found. Please contact your administrator.",
	POSITION_STORAGE_LIMIT_EXCEEDED:
		"The storage quota you are trying to allocate exceeds this position's remaining capacity. Please reduce the amount or contact your administrator.",

	// ── OCR / Summarization ───────────────────────────────────────────────────
	FILE_REQUIRED: "No file was received. Please attach a file and try again.",
	TEXT_REQUIRED: "Please provide the text content you would like to summarize.",
	SUMMARIZATION_UNAVAILABLE:
		"Document summarization is temporarily unavailable. Please try again later.",
	SUMMARIZATION_FAILED:
		"We could not generate a summary right now. Please try again later.",

	// ── Retention ─────────────────────────────────────────────────────────────
	RETENTION_INVALID_PERIOD:
		"This retention rule uses an invalid time period. Please contact your administrator.",

	// ── Contact / misc ────────────────────────────────────────────────────────
	INVALID_PHONE_NUMBER:
		"The phone number you entered is not valid. Please check the number and try again.",

	// ── Generic ───────────────────────────────────────────────────────────────
	GENERIC_SERVER_ERROR:
		"Something went wrong on our side. Please try again in a moment.",
} as const;
