/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import * as React from 'react'
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";

import { cn } from '@/shared/lib/utils'

import { SizeLimitsHeader } from '@/DMS/components/settings/size-limits/size-limits-header'
import { SizeLimitsFilterBar } from '@/DMS/components/settings/size-limits/size-limits-filter-bar'
import { SizeLimitsSummaryCards } from '@/DMS/components/settings/size-limits/size-limits-summary-cards'
import { SizeLimitsList } from '@/DMS/components/settings/size-limits/size-limits-list'
import { SizeLimitEmptyState } from '@/DMS/components/settings/size-limits/size-limit-empty-state'
import { SizeLimitLoadingState } from '@/DMS/components/settings/size-limits/size-limit-loading-state'
import { ConfirmDeleteDialog } from '@/DMS/components/settings/size-limits/confirm-delete-dialog'

import { SizeLimitDrawer } from './editor/size-limit-drawer'

import { useSizeLimits } from './hooks/useSizeLimits'
import { useSizeLimitEditor } from './hooks/useSizeLimitEditor'

import type {
	AnySizeLimit,
	SizeLimitScope,
	SizeLimitsFilters,
} from './utils/size-limit-types'
import { labelForScope } from './utils/size-limit-types'

function typeFromRow(
	row: AnySizeLimit | null | undefined,
): SizeLimitScope | null {
	if (!row) return null
	if ((row as any).organizationId) return 'org'
	if ((row as any).unitId) return 'unit'
	if ((row as any).positionId) return 'position'
	if ((row as any).employeePositionId) return 'employeePosition'
	if ((row as any).userId) return 'user'
	return null
}

export default function SizeLimitsPage() {
	const { t } = useTranslation()
  const { handleError } = useErrorHandler(t);

	const uiLabels = {
		title: t('dms.documents.settings.sizeLimits.page.title', t('dms.menu.sizeLimi')),
		subtitleMaxFile: t('dms.documents.settings.sizeLimits.page.subtitleMaxFile', 'Define the maximum upload file size.'),
		subtitleStorage: t('dms.documents.settings.sizeLimits.page.subtitleStorage', t('dms.menu.description')),
		refreshFailed: t('dms.documents.settings.sizeLimits.page.refreshFailed', 'Refresh failed'),
		missingContextTitle: t('dms.documents.settings.sizeLimits.page.missingContextTitle', 'Missing context'),
		missingContextSub: t('dms.documents.settings.sizeLimits.page.missingContextSub', 'Required context could not be resolved.'),
		noLimitsTitle: t('dms.documents.settings.sizeLimits.page.noLimitsTitle', 'No size limits found'),
		noLimitsSub: t('dms.documents.settings.sizeLimits.page.noLimitsSub', 'Create one for this {{scope}}.'),
		deleteTitle: t('dms.documents.settings.sizeLimits.deleteDialog.title', 'Delete size limit?'),
		deleteDesc: t('dms.documents.settings.sizeLimits.deleteDialog.description', 'This size limit will be permanently removed. This action cannot be undone.'),
		scopes: {
			org: t('dms.documents.settings.sizeLimits.scopes.org', 'Organization'),
			unit: t('dms.documents.settings.sizeLimits.scopes.unit', 'Unit'),
			position: t('dms.documents.settings.sizeLimits.scopes.position', 'Position'),
			employeePosition: t('dms.documents.settings.sizeLimits.scopes.employeePosition', 'Employee position'),
			user: t('dms.documents.settings.sizeLimits.scopes.user', 'User'),
			maxFile: t('dms.documents.settings.sizeLimits.scopes.maxFile', 'Max file size'),
		}
	}

	const pageBg = 'bg-dms-surface'

	const [scope, setScope] = React.useState<SizeLimitScope>('org')

	const [filters, setFilters] = React.useState<any>({
		query: '',
		status: 'all',
	})

	const [page, setPage] = React.useState(1)
	const [limit, setLimit] = React.useState(12)

	const [deleteTarget, setDeleteTarget] = React.useState<AnySizeLimit | null>(
		null,
	)

	const { items, total, loading, refresh, resolvedContext, canQuery, hint } =
		useSizeLimits({
			scope,
			filters,
			page,
			limit,
		})

	const {
		editorOpen,
		mode,
		row,
		openCreate,
		openEdit,
		closeEditor,
		saving,
		deletingId,
		onSave,
		onDelete,
	} = useSizeLimitEditor({
		scope,
		resolvedContext,
		onAfterMutation: refresh,
	})

	React.useEffect(() => {
		setPage(1)
		setLimit(12)
		closeEditor()
	}, [scope])

	const showSummary = !loading && items.length > 0
	const showEmptyNeedContext = !loading && !canQuery
	const showEmptyNoResults = !loading && canQuery && items.length === 0

	const headerSubtitle =
		scope === 'maxFile'
			? uiLabels.subtitleMaxFile
			: uiLabels.subtitleStorage

	const totals = React.useMemo(() => {
		let used = 0
		let lim = 0
		for (const r of items || []) {
			used += Number((r as any)?.storageUsedBytes ?? 0)
			lim += Number((r as any)?.storageLimitBytes ?? 0)
		}
		return { used, lim }
	}, [items])

	const drawerInitialType = React.useMemo<SizeLimitScope>(() => {
		if (mode === 'edit') return typeFromRow(row) ?? scope
		return scope
	}, [mode, row, scope])

	return (
		<div className={cn('w-full min-h-screen', pageBg)}>
			<SizeLimitsHeader
				title={uiLabels.title}
				subtitle={headerSubtitle}
				onRefresh={async () => {
					try {
						await refresh()
					} catch (e: any) {
						handleError(e)
					}
				}}
				isRefreshing={loading}
				onNew={() => openCreate()}
				canCreate={scope !== 'maxFile'}
			/>

			<div className="mx-auto w-full max-w-full px-4 sm:px-6 md:px-8">
				<div className="mt-4 grid gap-3">
					<SizeLimitsFilterBar
						disabled={loading}
						scope={scope}
						onScopeChange={setScope}
						query={filters.query ?? ''}
						onQueryChange={(q) => {
							setFilters((prev: any) => ({ ...prev, query: q }))
							setPage(1)
						}}
						hint={hint}
						typeLabel={uiLabels.scopes[scope] || labelForScope(scope)}
						context={resolvedContext}
					/>
				</div>
			</div>
			<div className="mx-auto w-full max-w-full px-4 sm:px-6 md:px-8 py-6">
				{loading && <SizeLimitLoadingState />}

				{showEmptyNeedContext && (
					<SizeLimitEmptyState
						title={uiLabels.missingContextTitle}
						subtitle={hint || uiLabels.missingContextSub}
					/>
				)}

				{showEmptyNoResults && (
					<SizeLimitEmptyState
						title={uiLabels.noLimitsTitle}
						subtitle={uiLabels.noLimitsSub.replace('{{scope}}', (uiLabels.scopes[scope] || labelForScope(scope)).toLowerCase())}
						onCreate={() => openCreate()}
					/>
				)}

				{showSummary && (
					<div className="mb-5">
						<SizeLimitsSummaryCards
							totalUsedBytes={totals.used}
							totalLimitBytes={totals.lim}
						/>
					</div>
				)}

				{!loading && items.length > 0 && (
					<div className={cn('space-y-6')}>
						<SizeLimitsList
							items={items}
							total={total}
							page={page}
							limit={limit}
							isLoading={loading}
							onEdit={(r) => openEdit(r)}
							onDelete={(r) => setDeleteTarget(r)}
							onPageChange={setPage}
							onLimitChange={(newLimit) => {
								setLimit(newLimit)
								setPage(1)
							}}
						/>
					</div>
				)}
			</div>
			<SizeLimitDrawer
				open={editorOpen}
				mode={mode}
				initialType={drawerInitialType}
				row={row}
				onClose={closeEditor}
				onSave={onSave}
				saving={saving}
			/>
			<ConfirmDeleteDialog
				open={!!deleteTarget}
				title={uiLabels.deleteTitle}
				description={uiLabels.deleteDesc}
				loading={deletingId === deleteTarget?.id}
				onClose={() => setDeleteTarget(null)}
				onConfirm={async () => {
					if (!deleteTarget) return
					await onDelete(deleteTarget)
					setDeleteTarget(null)
				}}
			/>
		</div>
	)
}
