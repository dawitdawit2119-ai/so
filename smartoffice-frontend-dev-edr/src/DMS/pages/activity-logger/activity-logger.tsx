import AuditLogPageShared from '@/shared/pages/audit-log/audit-log-page'
import { useTranslation } from 'react-i18next'

export default function ActivityLoggerPage() {
	const { t } = useTranslation()

	return (
		<AuditLogPageShared
			moduleKey="dms"
			title={t('dms.documents.activity.title')}
			subtitle={t('dms.documents.activity.subtitle')}
			limit={10}
		/>
	)
}
