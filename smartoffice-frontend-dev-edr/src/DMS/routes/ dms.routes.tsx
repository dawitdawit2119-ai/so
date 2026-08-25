import { Route } from 'react-router-dom'
import { DmsAppLayout } from './dmsAppLayout'
import DashboardPage from '../pages/dashboard/dashboard-page'
import DocumentsPage from '../pages/documents/documents-page'
import CreateDocumentPage from '../pages/documents/create-document-page'
import DmsBrowsePage from '../pages/browse/dms-browse-page'
import SharedDocumentsPage from '../pages/documents/shared-documents-page'
import CreateFolderInPathPage from '../pages/folders/create-folder-in-path'
import CreateDocumentInPathPage from '../pages/documents/create-documents-in-path'
import RecentDocumentsPage from '../pages/documents/recent-documents-page'
import DocumentsWithVersionsPage from '../pages/documents/documents-with-versions-page'
import OcrPage from '../pages/ocr/ocr-page'
import SizeLimitsPage from '../pages/settings/size-limits/size-limits-page'
import TrashedDocumentsPage from '../pages/documents/trashed-documents-page'
import ActivityLoggerPage from '../pages/activity-logger/activity-logger'
import NotFoundPage from '../pages/not-found/not-found'
import FavoritesPage from '../pages/favorite/favorites-list'
import RetentionPoliciesPage from '../pages/settings/retention/retention-policies-page'
import RetentionPolicyCreatePage from '../pages/settings/retention/retention-policy-create-page'
import RetentionPolicyEditPage from '../pages/settings/retention/retention-policy-edit-page'
import RetentionPolicyDetailsPage from '../pages/settings/retention/retention-policy-details-page'
import ReportsPage from '../pages/reports/reports-page'
import NotificationsPage from '../pages/notifications/notifications-page'
import MySharesPage from '../pages/my-shares/my-shares-page'

import DocumentTemplatesPage from '../pages/settings/document-templates/page'
import DocumentTemplateCreatePage from '../pages/settings/document-templates/create/page'
import DocumentTemplateDetailsPage from '../pages/settings/document-templates/details/page'
export function dmsRoutes() {
	return (
		<>
			<Route path="dms" element={<DmsAppLayout />}>
				<Route index element={<DashboardPage />} />
				<Route path="dashboard" element={<DashboardPage />} />

				<Route path="browse/*" element={<DmsBrowsePage />} />
				<Route
					path="folders/new/*"
					element={<CreateFolderInPathPage />}
				/>
				<Route
					path="documents/new/*"
					element={<CreateDocumentInPathPage />}
				/>
				<Route path="shared/*" element={<SharedDocumentsPage />} />
			<Route path="shared" element={<SharedDocumentsPage />} />
			<Route path="my-shares" element={<MySharesPage />} />
				<Route path="recent" element={<RecentDocumentsPage />} />
				<Route path="favorites" element={<FavoritesPage />} />

				<Route
					path="recent-with-versions"
					element={<DocumentsWithVersionsPage />}
				/>
				<Route path="ocr" element={<OcrPage />} />
				<Route path="trash" element={<TrashedDocumentsPage />} />
				<Route
					path="activity-logger"
					element={<ActivityLoggerPage />}
				/>

				<Route path="documents" element={<DocumentsPage />} />
				<Route path="documents/new" element={<CreateDocumentPage />} />

				<Route
					path="settings/retention"
					element={<RetentionPoliciesPage />}
				/>
				
				<Route
					path="settings/retention/new"
					element={<RetentionPolicyCreatePage />}
				/>
				<Route
					path="settings/retention/:id"
					element={<RetentionPolicyDetailsPage />}
				/>
				<Route
					path="settings/retention/:id/edit"
					element={<RetentionPolicyEditPage />}
				/>

				<Route
					path="settings/size-limits"
					element={<SizeLimitsPage />}
				/>

				<Route
					path="settings/document-templates"
					element={<DocumentTemplatesPage />}
				/>
				<Route
					path="settings/document-templates/new"
					element={<DocumentTemplateCreatePage />}
				/>
				<Route
					path="settings/document-templates/:id"
					element={<DocumentTemplateDetailsPage />}
				/>

				<Route path="reports" element={<ReportsPage />} />
				<Route path="notifications" element={<NotificationsPage />} />
				<Route path="*" element={<NotFoundPage />} />

				{/* <Route path="documents/:fileId/edit" element={<DocumentEditorPage />} /> */}
			</Route>
		</>
	)
}
