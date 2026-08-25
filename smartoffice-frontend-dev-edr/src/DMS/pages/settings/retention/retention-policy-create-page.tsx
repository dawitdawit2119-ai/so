/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import * as React from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";

import {
	createRetentionPolicy,
	CreateRetentionPolicyDto,
} from '@/DMS/api/retention-rules.api'
import { RetentionPolicyForm } from '@/DMS/components/retention/retention-policy-form'
import { buildRetentionListUrl } from '@/DMS/pages/settings/_shared/retention.routes'
import { cn } from '@/shared/lib/utils'

export default function RetentionPolicyCreatePage() {
	const navigate = useNavigate()
	const { t } = useTranslation()
  const { handleError } = useErrorHandler(t);

	const uiLabels = {
		messages: {
			creating: t('dms.documents.settings.retention.errors.creating', 'Creating…'),
			created: t('dms.documents.settings.retention.errors.created', 'Policy created'),
			failed: t('dms.documents.settings.retention.errors.failed', 'Create failed'),
		}
	}

	const pageBg = 'bg-dms-surface text-dms-text'
	const containerMaxWidth = 'max-w-[1100px]'

	const [busy, setBusy] = React.useState(false)
	const [error, setError] = React.useState<string | null>(null)

	const submit = React.useCallback(
		async (payload: CreateRetentionPolicyDto) => {
			try {
				setBusy(true)
				setError(null)

				toast.loading(uiLabels.messages.creating, { id: 'ret-create' })
				await createRetentionPolicy(payload)
				toast.success(uiLabels.messages.created, { id: 'ret-create' })

				navigate(buildRetentionListUrl())
			} catch (e: any) {
				const msg =
					e?.response?.data?.message || e?.message || uiLabels.messages.failed
				setError(msg)
				handleError(e)
			} finally {
				setBusy(false)
			}
		},
		[navigate, uiLabels.messages],
	)

	return (
		<div className={cn('w-full min-h-screen', pageBg)}>
			<div
				className={cn(
					'mx-auto w-full px-4 sm:px-6 md:px-8 py-6',
					containerMaxWidth,
				)}
			>
				<RetentionPolicyForm
					mode="create"
					busy={busy}
					error={error}
					onCancel={() => navigate(buildRetentionListUrl())}
					onSubmit={submit}
				/>
			</div>
		</div>
	)
}
