import React, { useState, useEffect } from 'react'
import { getAuditLogCommands, AuditLogCommand, AuditLogResponse } from '../../api/dms.api'

const ITEMS_PER_PAGE = 10

export default function ActivityLoggerPage() {
	const [logs, setLogs] = useState<AuditLogCommand[]>([])
	const [currentPage, setCurrentPage] = useState(1)
	const [totalCount, setTotalCount] = useState(0)
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState<string | null>(null)

	const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE)

	useEffect(() => {
		const fetchLogs = async () => {
			try {
				setLoading(true)
				setError(null)
				
				// Calculate skip from page number: skip = (currentPage - 1) * ITEMS_PER_PAGE
				const skip = (currentPage - 1) * ITEMS_PER_PAGE
				const data: AuditLogResponse = await getAuditLogCommands(skip, ITEMS_PER_PAGE)
				
				setLogs(data.items)
				setTotalCount(data.count)
			} catch (err) {
				setError(err instanceof Error ? err.message : 'Failed to load activity logs')
				setLogs([])
			} finally {
				setLoading(false)
			}
		}

		fetchLogs()
	}, [currentPage])

	const handlePrevious = () => {
		if (currentPage > 1) {
			setCurrentPage(currentPage - 1)
		}
	}

	const handleNext = () => {
		if (currentPage < totalPages) {
			setCurrentPage(currentPage + 1)
		}
	}

	return (
		<div className="p-6">
			<h1 className="text-2xl font-bold mb-6">Activity Logger</h1>

			{error && (
				<div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
					<p className="text-red-800">{error}</p>
				</div>
			)}

			{loading && (
				<div className="text-center py-8">
					<div className="inline-block">
						<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-dms-accent"></div>
					</div>
					<p className="mt-2 text-dms-text-secondary">Loading activity logs...</p>
				</div>
			)}

			{!loading && !error && logs.length === 0 && (
				<div className="text-center py-8">
					<p className="text-dms-text-secondary">No activity logs found</p>
				</div>
			)}

			{!loading && logs.length > 0 && (
				<>
					<div className="overflow-x-auto border border-dms-border rounded-lg bg-dms-surface">
						<table className="w-full">
							<thead className="bg-dms-surface-secondary">
								<tr>
									<th className="px-4 py-3 text-left text-sm font-semibold text-dms-text-strong">
										Timestamp
									</th>
									<th className="px-4 py-3 text-left text-sm font-semibold text-dms-text-strong">
										Entity Name
									</th>
									<th className="px-4 py-3 text-left text-sm font-semibold text-dms-text-strong">
										Query Method
									</th>
									<th className="px-4 py-3 text-left text-sm font-semibold text-dms-text-strong">
										Payload
									</th>
									<th className="px-4 py-3 text-left text-sm font-semibold text-dms-text-strong">
										ID
									</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-dms-border">
								{logs.map((log) => (
									<tr key={log.id} className="hover:bg-dms-hover">
										<td className="px-4 py-3 text-sm text-dms-text-strong">
											{new Date(log.createdAt).toLocaleString()}
										</td>
										<td className="px-4 py-3 text-sm text-dms-text-strong">
											{log.entityName}
										</td>
										<td className="px-4 py-3 text-sm text-dms-text-strong">
											<span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-dms-accent-subtle text-dms-accent">
												{log.queryMethod}
											</span>
										</td>
										<td className="px-4 py-3 text-sm text-dms-text-secondary">
											<code className="bg-dms-surface-secondary px-2 py-1 rounded text-xs">
												{JSON.stringify(log.payload, null, 2).substring(0, 50)}...
											</code>
										</td>
										<td className="px-4 py-3 text-sm text-dms-text-secondary font-mono">
											{log.id.substring(0, 8)}...
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>

					<div className="mt-6 flex items-center justify-between">
						<div className="text-sm text-dms-text-secondary">
							Showing page {currentPage} of {totalPages} ({totalCount} total items)
						</div>
						<div className="flex gap-2">
							<button
								onClick={handlePrevious}
								disabled={currentPage === 1}
								className="px-4 py-2 border border-dms-border rounded-lg text-sm font-medium text-dms-text hover:bg-dms-hover disabled:opacity-50 disabled:cursor-not-allowed"
							>
								Previous
							</button>
							<div className="flex items-center gap-2">
								{Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
									let pageNum
									if (totalPages <= 5) {
										pageNum = i + 1
									} else if (currentPage <= 3) {
										pageNum = i + 1
									} else if (currentPage >= totalPages - 2) {
										pageNum = totalPages - 4 + i
									} else {
										pageNum = currentPage - 2 + i
									}
									return (
										<button
											key={pageNum}
											onClick={() => setCurrentPage(pageNum)}
											className={`px-3 py-2 text-sm font-medium rounded-lg ${
												currentPage === pageNum
													? 'bg-dms-accent text-dms-accent-foreground'
													: 'border border-dms-border text-dms-text hover:bg-dms-hover'
											}`}
										>
											{pageNum}
										</button>
									)
								})}
							</div>
							<button
								onClick={handleNext}
								disabled={currentPage === totalPages}
								className="px-4 py-2 border border-dms-border rounded-lg text-sm font-medium text-dms-text hover:bg-dms-hover disabled:opacity-50 disabled:cursor-not-allowed"
							>
								Next
							</button>
						</div>
					</div>
				</>
			)}
		</div>
	)
}
