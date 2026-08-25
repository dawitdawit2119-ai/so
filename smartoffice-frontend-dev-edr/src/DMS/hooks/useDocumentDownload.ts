/* eslint-disable @typescript-eslint/no-explicit-any */
import { useTranslation } from 'react-i18next'
import { useErrorHandler } from '@/shared/hooks/useErrorHandler'
import { toast } from 'sonner'
import { downloadManager, DownloadOptions, DownloadResult } from '@/DMS/utils/download-manager'
import { getDocument } from '@/DMS/api/dms.api'

interface UseDocumentDownloadOptions extends DownloadOptions {
  onDownloadStart?: (filename: string) => void
  onDownloadComplete?: (result: DownloadResult) => void
  onDownloadError?: (error: string) => void
  onProgress?: (progress: number) => void
}

interface UseDocumentDownloadReturn {
  downloadDocument: (docId: string, customFilename?: string) => Promise<void>
  downloadFromUrl: (url: string, filename: string) => Promise<void>
  isDownloading: boolean
  downloadProgress: number
  lastDownloadResult: DownloadResult | null
  currentFilename: string | null
  cancelDownload: () => void
  activeDownloads: number
}

import { useCallback, useState, useRef, useEffect } from 'react'

export function useDocumentDownload(
  options: UseDocumentDownloadOptions = {}
): UseDocumentDownloadReturn {
  const { t } = useTranslation()
  const { handleError } = useErrorHandler(t)
  const [isDownloading, setIsDownloading] = useState(false)
  const [downloadProgress, setDownloadProgress] = useState(0)
  const [lastDownloadResult, setLastDownloadResult] = useState<DownloadResult | null>(null)
  const [currentFilename, setCurrentFilename] = useState<string | null>(null)
  const [activeDownloads, setActiveDownloads] = useState(0)
  
  const abortControllerRef = useRef<AbortController | null>(null)

  const {
    onDownloadStart,
    onDownloadComplete,
    onDownloadError,
    onProgress,
    ...downloadOptions
  } = options
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveDownloads(downloadManager.getActiveDownloadCount())
    }, 1000)
    
    return () => clearInterval(interval)
  }, [])

  const updateProgress = useCallback((progress: number) => {
    setDownloadProgress(progress)
    if (onProgress) {
      onProgress(progress)
    }
  }, [onProgress])

  const downloadDocument = useCallback(async (
    docId: string,
    customFilename?: string
  ) => {
    try {
      setIsDownloading(true)
      setDownloadProgress(0)
      setLastDownloadResult(null)
            abortControllerRef.current = new AbortController()
            updateProgress(10)
      const doc = await getDocument(docId)
            const downloadUrl = doc?.presignedUrl?.presigned
      if (!downloadUrl) {
        throw new Error('No download URL available for this document')
      }
            const filename = downloadManager.generateFilename(doc, customFilename)
      setCurrentFilename(filename)
            if (onDownloadStart) {
        onDownloadStart(filename)
      }
      
      updateProgress(30)
            const result = await downloadManager.download(downloadUrl, filename, {
        ...downloadOptions,
        showToast: false,
      })
      
      updateProgress(100)
      setLastDownloadResult(result)
            if (onDownloadComplete) {
        onDownloadComplete(result)
      }
      
      if (result.success) {
        toast.success(`Downloaded: ${filename}`)
      } else {
        handleError(new Error(result.error || 'Download failed'))
        if (onDownloadError) {
          onDownloadError(result.error || 'Unknown error')
        }
      }
      
    } catch (error: any) {
      const errorMessage = error?.message || 'Failed to download document'
      setLastDownloadResult({
        success: false,
        methodUsed: 'window',
        filename: customFilename || 'document',
        error: errorMessage,
        duration: 0,
      })
      
      handleError(error)
      
      if (onDownloadError) {
        onDownloadError(errorMessage)
      }
    } finally {
      setIsDownloading(false)
      setDownloadProgress(0)
      setCurrentFilename(null)
      abortControllerRef.current = null
    }
  }, [downloadOptions, onDownloadStart, onDownloadComplete, onDownloadError, updateProgress, handleError])

  const downloadFromUrl = useCallback(async (url: string, filename: string) => {
    try {
      setIsDownloading(true)
      setDownloadProgress(0)
      setCurrentFilename(filename)
      
      if (onDownloadStart) {
        onDownloadStart(filename)
      }
      
      updateProgress(20)
      
      const result = await downloadManager.download(url, filename, downloadOptions)
      
      updateProgress(100)
      setLastDownloadResult(result)
      
      if (onDownloadComplete) {
        onDownloadComplete(result)
      }
      
    } catch (error: any) {
      const errorMessage = error?.message || 'Failed to download'
      setLastDownloadResult({
        success: false,
        methodUsed: 'window',
        filename,
        error: errorMessage,
        duration: 0,
      })
      
      if (onDownloadError) {
        onDownloadError(errorMessage)
      }
    } finally {
      setIsDownloading(false)
      setDownloadProgress(0)
      setCurrentFilename(null)
    }
  }, [downloadOptions, onDownloadStart, onDownloadComplete, onDownloadError, updateProgress])

  const cancelDownload = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      setIsDownloading(false)
      setDownloadProgress(0)
      setCurrentFilename(null)
      toast.info('Download cancelled')
    }
  }, [])

  return {
    downloadDocument,
    downloadFromUrl,
    isDownloading,
    downloadProgress,
    lastDownloadResult,
    currentFilename,
    cancelDownload,
    activeDownloads,
  }
}