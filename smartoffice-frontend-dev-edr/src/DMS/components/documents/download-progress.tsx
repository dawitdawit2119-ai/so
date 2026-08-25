import React from 'react'
import { X, CheckCircle, Download, AlertCircle } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { downloadManager } from '../../utils/download-manager'
import { useTranslation } from "react-i18next"

interface DownloadItem {
  id: string
  filename: string
  progress: number
  status: 'downloading' | 'completed' | 'error'
  error?: string
}

export const DownloadProgress: React.FC = () => {
  const { t } = useTranslation()
  const [downloads, setDownloads] = React.useState<DownloadItem[]>([])
  const [isVisible, setIsVisible] = React.useState(false)
  const [activeCount, setActiveCount] = React.useState(0)

  React.useEffect(() => {
    const interval = setInterval(() => {
      const count = downloadManager.getActiveDownloadCount()
      setActiveCount(count)
      if (count > 0 && !isVisible) {
        setIsVisible(true)
      } else if (count === 0 && isVisible) {
        setTimeout(() => {
          if (downloadManager.getActiveDownloadCount() === 0) {
            setIsVisible(false)
          }
        }, 2000)
      }
      setDownloads(prev => prev.map(dl => {
        if (dl.status === 'downloading') {
          const newProgress = Math.min(dl.progress + 5, 95)
          return { ...dl, progress: newProgress }
        }
        return dl
      }))
    }, 500)

    return () => clearInterval(interval)
  }, [isVisible])

  const handleCancel = (id: string) => {
    setDownloads(prev => prev.filter(dl => dl.id !== id))
    if (downloads.length <= 1) {
      setIsVisible(false)
    }
  }

  const handleCancelAll = () => {
    downloadManager.cancelAllDownloads()
    setDownloads([])
    setIsVisible(false)
  }

  if (!isVisible || activeCount === 0) return null

  const completedDownloads = downloads.filter(d => d.status === 'completed').length
  const errorDownloads = downloads.filter(d => d.status === 'error').length
  const downloadingCount = downloads.filter(d => d.status === 'downloading').length

  return (
    <div className="fixed bottom-4 right-4 z-50 animate-in slide-in-from-bottom-5 duration-300">
      <div className="bg-dms-surface rounded-lg shadow-xl border border-gray-200 border-dms-border p-4 min-w-[320px] max-w-md">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="relative">
              <Download className="h-5 w-5 text-blue-500" />
              {activeCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-blue-500 text-[10px] font-medium text-white">
                  {activeCount}
                </span>
              )}
            </div>
            <div>
              <h3 className="font-semibold text-dms-text">
                {t('dms.downloads.title')}
              </h3>
              <p className="text-xs text-dms-text-secondary">
                {t('dms.downloads.status.active', { count: downloadingCount })}, {t('dms.downloads.status.completed', { count: completedDownloads })}
                {errorDownloads > 0 && `, ${t('dms.downloads.status.failed', { count: errorDownloads })}`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={handleCancelAll}
              className="p-1 text-dms-text-disabled hover:text-dms-text-secondary hover:text-dms-text-strong transition-colors"
              title={t('dms.downloads.actions.cancelAll')}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="mb-4">
          <div className="flex justify-between text-xs text-dms-text-secondary mb-1">
            <span>{t('dms.documents.downloads.overallProgress')}</span>
            <span>{downloads.length > 0
              ? Math.round(downloads.reduce((acc, d) => acc + d.progress, 0) / downloads.length)
              : 0}%
            </span>
          </div>
          <div className="h-2 bg-gray-200 bg-dms-surface-secondary rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 transition-all duration-300"
              style={{
                width: downloads.length > 0
                  ? `${downloads.reduce((acc, d) => acc + d.progress, 0) / downloads.length}%`
                  : '0%'
              }}
            />
          </div>
        </div>
        <div className="space-y-3 max-h-60 overflow-y-auto">
          {downloads.slice(0, 3).map((download) => (
            <div key={download.id} className="flex items-center gap-3 p-2 rounded hover:bg-dms-hover hover:bg-dms-hover/50">
              <div className="flex-shrink-0">
                {download.status === 'downloading' ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-500 border-t-transparent" />
                ) : download.status === 'completed' ? (
                  <CheckCircle className="h-4 w-4 text-green-500" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-red-500" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-dms-text truncate">
                  {download.filename}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex-1 h-1.5 bg-gray-200 bg-dms-surface-secondary rounded-full overflow-hidden">
                    <div
                      className={cn(
                        "h-full transition-all duration-300",
                        download.status === 'downloading' && "bg-blue-500",
                        download.status === 'completed' && "bg-green-500",
                        download.status === 'error' && "bg-red-500"
                      )}
                      style={{ width: `${download.progress}%` }}
                    />
                  </div>
                  <span className="text-xs text-dms-text-secondary">
                    {download.status === 'downloading' ? `${download.progress}%` :
                      download.status === 'completed' ? t('dms.documents.downloads.status.done') : t('dms.documents.downloads.status.error')}
                  </span>
                </div>
                {download.error && (
                  <p className="text-xs text-red-500 truncate mt-1">
                    {download.error}
                  </p>
                )}
              </div>

              <button
                onClick={() => handleCancel(download.id)}
                className="p-1 text-dms-text-disabled hover:text-dms-text-secondary hover:text-dms-text-strong transition-colors"
                title={t('dms.documents.downloads.actions.cancel')}
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}

          {downloads.length > 3 && (
            <div className="text-center text-sm text-dms-text-secondary pt-2 border-t border-dms-border">
              {t('dms.documents.downloads.status.more', { count: downloads.length - 3 })}
            </div>
          )}
        </div>
        <div className="mt-4 pt-3 border-t border-gray-200 border-dms-border">
          <div className="flex justify-between">
            <button
              onClick={() => setIsVisible(false)}
              className="text-sm text-dms-text-secondary hover:text-dms-text-secondary hover:text-dms-text px-3 py-1.5 rounded hover:bg-dms-hover"
            >
              {t('dms.documents.downloads.actions.hide')}
            </button>
            <button
              onClick={handleCancelAll}
              className="text-sm text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 px-3 py-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20"
            >
              {t('dms.documents.downloads.actions.cancelAll')}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}