/* eslint-disable @typescript-eslint/no-explicit-any */
import { dmsHttp } from './dms.http'

export type AdminDashboardReportRequest = {
	startDate: string
	endDate: string
	unitId?: string
	organizationId?: string
}

export async function postAdminDashboardReport(
	payload: AdminDashboardReportRequest,
): Promise<any> {
	const { data } = await dmsHttp.post('api/reports/admin-dashboard', payload)
	return data
}
