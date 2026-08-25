'use client'
import { PaginationBar } from '@/DMS/components/documents/pagination-bar'
import { SizeLimitCard } from './size-limit-card'
import { AnySizeLimit } from '@/DMS/pages/settings/size-limits/utils/size-limit-types'
import { cn } from '@/shared/lib/utils'

export function SizeLimitsList({
	items,
	isLoading,
	page,
	limit,
	total,
	onPageChange,
	onLimitChange,
	onEdit,
	onDelete,
}: {
	items: AnySizeLimit[]
	isLoading: boolean
	page: number
	limit: number
	total: number
	onPageChange: (p: number) => void
	onLimitChange: (l: number) => void
	onEdit: (row: AnySizeLimit) => void
	onDelete: (row: AnySizeLimit) => void
}) {
	return (
		<div>
			<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
				{items.map((row) => (
					<SizeLimitCard
						key={row.id}
						row={row}
						onEdit={() => onEdit(row)}
						onDelete={() => onDelete(row)}
					/>
				))}
			</div>

			{total > 0 ? (
				<div className="mt-6">
					<PaginationBar
						page={page}
						limit={limit}
						total={total}
						isLoading={isLoading}
						onPageChange={onPageChange}
						onLimitChange={(newLimit) => {
							onLimitChange(newLimit)
							onPageChange(1)
						}}
					/>
				</div>
			) : null}
		</div>
	)
}
