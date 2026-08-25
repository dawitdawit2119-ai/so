import * as React from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";

import {
	getRetentionPolicy,
	updateRetentionPolicy,
	CreateRetentionPolicyDto,
} from '@/DMS/api/retention-rules.api'
import { RetentionPolicyForm } from '@/DMS/components/retention/retention-policy-form'
import { buildRetentionListUrl } from '@/DMS/pages/settings/_shared/retention.routes'
import { cn } from '@/shared/lib/utils'

export default function RetentionPolicyEditPage() {
	const { t } = useTranslation()
  const { handleError } = useErrorHandler(t);
	const navigate = useNavigate()
	const params = useParams()
	const id = String((params as any)?.id || '')

	const uiLabels = {
		toasts: {
			failedToLoad: t('dms.documents.settings.retention.edit.failedToLoad', 'Failed to load policy'),
			saving: t('dms.documents.settings.retention.edit.saving', 'Saving…'),
			saved: t('dms.documents.settings.retention.edit.saved', 'Saved'),
			saveFailed: t('dms.documents.settings.retention.edit.saveFailed', 'Save failed'),
		},
		loading: t('dms.documents.settings.retention.edit.loading', 'Loading…'),
	}

	const pageBg = 'bg-dms-surface text-dms-text'
	const border = 'border-dms-border'
	const surfaceSoft = 'bg-dms-bg'
	const textMuted = 'text-dms-text-secondary'
	const containerMaxWidth = 'max-w-[1100px]'

	const [busy, setBusy] = React.useState(false)
	const [error, setError] = React.useState<string | null>(null)

	const [loading, setLoading] = React.useState(true)
	const [initial, setInitial] = React.useState<
		Partial<CreateRetentionPolicyDto>
	>({})

	React.useEffect(() => {
		if (!id) return

		;(async () => {
			try {
				setLoading(true)
				const p = await getRetentionPolicy(id)

				setInitial({
					name: p?.name as any,
					organizationId: String(p?.organizationId || ''),
					periodValue: Number(p?.periodValue ?? 5),
					periodUnit: p?.periodUnit as any,
					startFrom: p?.startFrom as any,
					action: p?.action as any,
					documentType: p?.documentType as any,
					description: p?.description || '',
				})
			} catch (e: any) {
				handleError(e)
			} finally {
				setLoading(false)
			}
		})()
	}, [id])

	const submit = React.useCallback(
		async (payload: CreateRetentionPolicyDto) => {
			try {
				setBusy(true)
				setError(null)

				toast.loading(uiLabels.toasts.saving, { id: 'ret-save' })
				await updateRetentionPolicy(id, payload)
				toast.success(uiLabels.toasts.saved, { id: 'ret-save' })

				navigate(buildRetentionListUrl())
			} catch (e: any) {
				const msg =
					e?.response?.data?.message || e?.message || uiLabels.toasts.saveFailed
				setError(msg)
				handleError(e)
			} finally {
				setBusy(false)
			}
		},
		[id, navigate, uiLabels],
	)

	if (loading) {
		return (
			<div className={cn('w-full min-h-screen', pageBg)}>
				<div
					className={cn(
						'mx-auto w-full px-4 sm:px-6 md:px-8 py-10',
						containerMaxWidth,
					)}
				>
					<div
						className={cn(
							'rounded-xl border px-5 py-6 text-sm',
							border,
							surfaceSoft,
							textMuted,
						)}
					>
						{uiLabels.loading}
					</div>
				</div>
			</div>
		)
	}

	return (
		<div className={cn('w-full min-h-screen', pageBg)}>
			<div
				className={cn(
					'mx-auto w-full px-4 sm:px-6 md:px-8 py-6',
					containerMaxWidth,
				)}
			>
				<RetentionPolicyForm
					mode="edit"
					initial={initial}
					busy={busy}
					error={error}
					onCancel={() => navigate(buildRetentionListUrl())}
					onSubmit={submit}
				/>
			</div>
		</div>
	)
}
