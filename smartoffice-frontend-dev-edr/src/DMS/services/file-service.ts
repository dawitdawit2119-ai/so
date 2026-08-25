import type { AxiosInstance } from 'axios'
import { presignedAxios } from '@/shared/services/presignedAxios'
import { withHeadersDMS } from './withHeaders'
import { normalizeSecureUrl } from '@/shared/config/env'
import {
	XSSUploadValidator,
	type XSSUploadValidationContext,
} from '@/shared/services/validation'

export const UUID_RE =
	/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

const isValidUUID = (id: string): boolean => UUID_RE.test(id)
export type UUID = string

export interface UploadContext<TBody> {
	endpoint: string
	buildBody: (file: File, fileName: string, parentId: UUID) => TBody
	allowedMimeTypes?: string[]
	allowedExtensions?: string[]
	maxSizeMB?: number
	uploadContext?:
		| 'record'
		| 'external-portal'
		| 'incoming'
		| 'outgoing'
		| 'signature'
	module?: 'record-management' | 'user-management' | 'external-portal'
}

export type DmsAuthOptions = {
	withAuth?: boolean

	token?: string
}

export async function uploadMeta<TBody>(
	ctx: UploadContext<TBody>,
	file: File,
	fileName: string,
	parentId: UUID,
	axiosInstance: AxiosInstance,
	auth?: DmsAuthOptions,
) {
	if (!isValidUUID(parentId)) throw new Error('Invalid UUID provided')

	const validationContext: XSSUploadValidationContext = {
		allowedMimeTypes: ctx.allowedMimeTypes,
		allowedExtensions: ctx.allowedExtensions,
		maxSizeMB: ctx.maxSizeMB,
		uploadContext: ctx.uploadContext || 'record',
	}

	const validationResult = await XSSUploadValidator.validateFileForUpload(
		file,
		validationContext,
	)

	if (!validationResult.isValid) {
		throw new Error(
			validationResult.clientValidation.fileName?.error ||
				validationResult.clientValidation.extension?.error ||
				validationResult.clientValidation.mimeType?.error ||
				validationResult.clientValidation.size?.error ||
				'File validation failed',
		)
	}

	const body = ctx.buildBody(file, fileName, parentId)
	const { data } = await axiosInstance.post(ctx.endpoint, body, {
		headers: withHeadersDMS({
			auth: !!auth?.withAuth,
			token: auth?.token,
		}),
	})
	return data
}

export const getFile = async (
	endpoint: string,
	id: string,
	axiosInstance: AxiosInstance,
	auth?: DmsAuthOptions,
) => {
	try {
		const response = await axiosInstance.get(`${endpoint}/${id}`, {
			headers: withHeadersDMS({
				auth: !!auth?.withAuth,
				token: auth?.token,
			}),
		})
		return response.data
	} catch (error) {
		console.error('Failed to fetch file:', error)
		throw error
	}
}

export const uploadFileDms = async (
	file: File,
	uploadUrl: string,
	auth?: DmsAuthOptions,
	onProgress?: (progress: { loaded: number; total: number }) => void,
) => {
	if (!uploadUrl) throw new Error('Upload URL is undefined.')
	const resolvedUploadUrl = normalizeSecureUrl(uploadUrl)

	const contentType = file?.type?.trim() || 'application/octet-stream'

	const uploadRes = await presignedAxios.put(resolvedUploadUrl, file, {
		headers: withHeadersDMS({
			auth: !!auth?.withAuth,
			token: auth?.token,
			extra: {
				'Content-Type': contentType,
			},
		}),
		onUploadProgress: onProgress
			? (e) => onProgress({ loaded: e.loaded, total: e.total || 0 })
			: undefined,
	})

	return uploadRes
}

export async function updateStatus(
	endpoint: string,
	fileId: UUID,
	parentId: UUID,
	uploadedSuccessfully: boolean,
	axiosInstance: AxiosInstance,
	validationContext?: XSSUploadValidationContext,
	auth?: DmsAuthOptions,
) {
	if (!isValidUUID(fileId) || !isValidUUID(parentId))
		throw new Error('Invalid UUID provided')

	const statusPayload: any = {
		id: fileId,
		parentId,
		uploadedSuccessfully,
	}

	if (validationContext) {
		statusPayload.validationContext = validationContext
	}

	const { data } = await axiosInstance.patch(
		`${endpoint}/${fileId}/upload-status`,
		statusPayload,
		{
			headers: withHeadersDMS({
				auth: !!auth?.withAuth,
				token: auth?.token,
			}),
		},
	)
	return data
}

export async function updateIncomingRecordStatus(
	endpoint: string,
	fileId: UUID,
	uploadedSuccessfully: boolean,
	axiosInstance: AxiosInstance,
	auth?: DmsAuthOptions,
) {
	if (!isValidUUID(fileId)) throw new Error('Invalid UUID provided')

	const { data } = await axiosInstance.patch(
		`${endpoint}/upload-status`,
		{ recordId: fileId, uploadedSuccessfully },
		{
			headers: withHeadersDMS({
				auth: !!auth?.withAuth,
				token: auth?.token,
			}),
		},
	)
	return data
}

export async function deleteFile(
	endpoint: string,
	fileId: UUID,
	axiosInstance: AxiosInstance,
	parentId?: UUID,
	auth?: DmsAuthOptions,
) {
	if (!isValidUUID(fileId)) throw new Error('Invalid fileId provided')
	if (parentId && !isValidUUID(parentId))
		throw new Error('Invalid parentId provided')

	const url =
		parentId !== undefined
			? `${endpoint}/${fileId}?parentId=${parentId}`
			: `${endpoint}/${fileId}`

	const { data } = await axiosInstance.delete(url, {
		headers: withHeadersDMS({
			auth: !!auth?.withAuth,
			token: auth?.token,
		}),
	})
	return data
}
