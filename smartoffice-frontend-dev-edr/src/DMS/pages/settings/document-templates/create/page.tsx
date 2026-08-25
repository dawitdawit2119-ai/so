/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import * as React from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";

import {
	createDocumentTemplate,
	pickTemplatePresignedUrl,
	uploadDocumentTemplateFile,
	updateDocumentTemplateUploadStatus,
	type CreateDocumentTemplateDto,
} from '@/DMS/api/document-templates.api'

import { DocumentTemplateForm } from '@/DMS/components/document-templates/document-template-form'
import { buildDocumentTemplatesListUrl } from '@/DMS/pages/settings/_shared/document-templates.routes'
import { cn } from '@/shared/lib/utils'

export default function DocumentTemplateCreatePage() {
	const navigate = useNavigate()
	const { t } = useTranslation()
  const { handleError } = useErrorHandler(t);

	const uiLabels = React.useMemo(() => ({
		creating: t('dms.documents.settings.templates.create.creating', 'Creating template...'),
		uploaded: t('dms.documents.settings.templates.create.uploaded', 'Template uploaded'),
		presignedFailed: t('dms.documents.settings.templates.create.presignedFailed', 'Failed to get presigned upload URL'),
		createFailed: t('dms.documents.settings.templates.create.createFailed', 'Create failed')
	}), [t])

	const pageBg = 'bg-dms-surface'
	const containerMaxWidth = 'max-w-[1100px]'

	const [busy, setBusy] = React.useState(false)
	const [error, setError] = React.useState<string | null>(null)

	const submit = React.useCallback(
		async (payload: {
			dto: Omit<CreateDocumentTemplateDto, 'fileInfo'>
			file: File
		}) => {
			const { dto, file } = payload

			let templateId: string | null = null

			try {
				setBusy(true)
				setError(null)

				toast.loading(uiLabels.creating, { id: 'tpl-create' })

				const created = await createDocumentTemplate({
					...dto,
					fileInfo: {
						fileName: file.name,
						originalname: file.name,
						contentType: file.type || 'application/octet-stream',
						size: Number(file.size || 0),
					},
				})

				templateId = String(created?.id ?? '')
				const presigned = pickTemplatePresignedUrl(created)

				if (!templateId || !presigned) {
					throw new Error(uiLabels.presignedFailed)
				}

				try {
					await uploadDocumentTemplateFile(file, presigned)

					await updateDocumentTemplateUploadStatus(templateId, true)

					toast.success(uiLabels.uploaded, { id: 'tpl-create' })
					navigate(buildDocumentTemplatesListUrl())
				} catch (uploadErr: any) {
					try {
						if (templateId) {
							await updateDocumentTemplateUploadStatus(
								templateId,
								false,
							)
						}
					} catch {
						console.log('error')
					}
					throw uploadErr
				}
			} catch (e: any) {
				const msg =
					e?.response?.data?.message || e?.message || uiLabels.createFailed
				setError(msg)
				handleError(e)
			} finally {
				setBusy(false)
			}
		},
		[navigate],
	)

	return (
		<div className={cn('w-full min-h-screen', pageBg)}>
			<div
				className={cn(
					'mx-auto w-full px-4 sm:px-6 md:px-8 py-6',
					containerMaxWidth,
				)}
			>
				<DocumentTemplateForm
					mode="create"
					busy={busy}
					error={error}
					onCancel={() => navigate(buildDocumentTemplatesListUrl())}
					onSubmit={submit}
				/>
			</div>
		</div>
	)
}
