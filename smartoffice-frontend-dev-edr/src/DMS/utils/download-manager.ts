/* eslint-disable @typescript-eslint/no-explicit-any */
import { toast } from 'sonner'

export interface DownloadOptions {
  filename?: string
  forceDownload?: boolean
  showToast?: boolean
  maxRetries?: number
  timeout?: number
}

export interface DownloadResult {
  success: boolean
  methodUsed: 'blob' | 'anchor' | 'window' | 'iframe'
  filename: string
  error?: string
  duration: number
}

export class DownloadManager {
  private static instance: DownloadManager
  private activeDownloads: Map<string, boolean> = new Map()
  private readonly DEFAULT_TIMEOUT = 30000 
  private readonly DEFAULT_RETRIES = 2
  private constructor() {}

  static getInstance(): DownloadManager {
    if (!DownloadManager.instance) {
      DownloadManager.instance = new DownloadManager()
    }
    return DownloadManager.instance
  }


  static sanitizeFilename(name: string): string {
    return name
      .replace(/[<>:"/\\|?*]+/g, '-')
      .replace(/[\u0000-\u001F\u007F]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .substring(0, 255)
  }

  static getFileExtension(doc: any): string {
    const fileName = String(
      doc?.fileInfo?.fileName ||
      doc?.fileInfo?.originalname ||
      doc?.versions?.[0]?.fileInfo?.fileName ||
      ''
    )
    const match = fileName.toLowerCase().match(/\.([a-z0-9]+)$/)
    if (match) return match[1]

    const docType = String(doc?.documentType || '').toLowerCase()
    const extensionMap: Record<string, string> = {
      word: 'docx',
      sheet: 'xlsx',
      slide: 'pptx',
      pdf: 'pdf',
      text: 'txt',
      image: 'png',
      archive: 'zip',
    }

    return extensionMap[docType] || 'bin'
  }

 static generateFilename(doc: any, customName?: string): string {
  const baseName = customName || DownloadManager.sanitizeFilename(
    doc?.name?.en || 
    doc?.title || 
    doc?.filename || 
    'document'
  )
  
  const ext = DownloadManager.getFileExtension(doc)
  const hasExtension = /\.[a-z0-9]+$/i.test(baseName)
  
  return hasExtension ? baseName : `${baseName}.${ext}`
}

generateFilename(doc: any, customName?: string): string {
  return DownloadManager.generateFilename(doc, customName)
}

  async download(
    url: string,
    filename: string,
    options: DownloadOptions = {}
  ): Promise<DownloadResult> {
    const startTime = Date.now()
    const downloadId = `${filename}-${Date.now()}`
    
    const {
      forceDownload = true,
      showToast = true,
      maxRetries = this.DEFAULT_RETRIES,
      timeout = this.DEFAULT_TIMEOUT,
    } = options
    if (this.activeDownloads.has(downloadId)) {
      const duration = Date.now() - startTime
      return {
        success: false,
        methodUsed: 'window',
        filename,
        error: 'Download already in progress',
        duration,
      }
    }

    this.activeDownloads.set(downloadId, true)
    
    if (showToast) {
      toast.loading(`Preparing download: ${filename}`, { id: downloadId })
    }

    try {
      let result: any
      let retryCount = 0
      
      while (retryCount <= maxRetries) {
        try {
          result = await this.tryFetchBlob(url, filename, timeout)
          break
        } catch (error1) {
          if (retryCount >= maxRetries) {
            try {
              result = await this.tryAnchorTag(url, filename, forceDownload)
              break
            } catch (error2) {
              try {
                result = await this.tryWindowOpen(url, filename, forceDownload)
                break
              } catch (error3) {
                result = await this.tryIframe(url, filename)
                break
              }
            }
          }
          retryCount++
        }
      }

      const duration = Date.now() - startTime
      const finalResult = { ...result!, duration }
      
      if (showToast) {
        if (finalResult.success) {
          toast.success(`Downloaded: ${filename}`, { 
            id: downloadId,
            duration: 2000 
          })
        } else {
          toast.error(`Download failed: ${finalResult.error}`, { 
            id: downloadId,
            duration: 3000 
          })
        }
      }

      return finalResult
      
    } catch (error: any) {
      const duration = Date.now() - startTime
      const result: DownloadResult = {
        success: false,
        methodUsed: 'window',
        filename,
        error: error?.message || 'Unknown download error',
        duration,
      }
      
      if (showToast) {
        toast.error(`Download failed: ${result.error}`, { 
          id: downloadId,
          duration: 3000 
        })
      }
      
      return result
    } finally {
      this.activeDownloads.delete(downloadId)
    }
  }

  private async tryFetchBlob(
    url: string,
    filename: string,
    timeout: number
  ): Promise<Omit<DownloadResult, 'duration'>> {
    return new Promise((resolve, reject) => {
      const startTime = Date.now()
      const controller = new AbortController()
      const timeoutId = setTimeout(() => {
        controller.abort()
        const duration = Date.now() - startTime
        reject(new Error(`Fetch timeout after ${duration}ms`))
      }, timeout)

      fetch(url, { signal: controller.signal })
        .then(async (response) => {
          clearTimeout(timeoutId)
          
          if (!response.ok) {
            reject(new Error(`HTTP ${response.status}: ${response.statusText}`))
            return
          }

          const blob = await response.blob()
                    if (blob.size === 0) {
            reject(new Error('Empty file received'))
            return
          }

          const blobUrl = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = blobUrl
          a.download = filename
          a.style.display = 'none'
          
          document.body.appendChild(a)
          a.click()
                    setTimeout(() => {
            document.body.removeChild(a)
            URL.revokeObjectURL(blobUrl)
          }, 100)

          resolve({
            success: true,
            methodUsed: 'blob',
            filename,
          })
        })
        .catch((error) => {
          clearTimeout(timeoutId)
          reject(error)
        })
    })
  }

  private async tryAnchorTag(
    url: string,
    filename: string,
    forceDownload: boolean
  ): Promise<Omit<DownloadResult, 'duration'>> {
    return new Promise((resolve, reject) => {
      const a = document.createElement('a')
      a.href = url
      
      if (forceDownload) {
        a.download = filename
        a.target = '_blank'
      }
      
      a.style.display = 'none'
      document.body.appendChild(a)
            const cleanup = () => {
        document.body.removeChild(a)
        resolve({
          success: true,
          methodUsed: 'anchor',
          filename,
        })
      }
            setTimeout(cleanup, 1000)
      
      a.click()
            setTimeout(() => {
        if (document.body.contains(a)) {
          document.body.removeChild(a)
          reject(new Error('Anchor download timeout'))
        }
      }, 5000)
    })
  }

  private async tryWindowOpen(
    url: string,
    filename: string,
    forceDownload: boolean
  ): Promise<Omit<DownloadResult, 'duration'>> {
    return new Promise((resolve, reject) => {
      const separator = url.includes('?') ? '&' : '?'
      const downloadUrl = forceDownload 
        ? `${url}${separator}response-content-disposition=attachment%3B%20filename%3D${encodeURIComponent(filename)}`
        : url
      
      const newWindow = window.open(downloadUrl, '_blank')
      
      if (!newWindow) {
        window.location.href = downloadUrl
        setTimeout(() => {
          resolve({
            success: true,
            methodUsed: 'window',
            filename,
          })
        }, 1000)
      } else {
        const checkInterval = setInterval(() => {
          if (newWindow.closed) {
            clearInterval(checkInterval)
            resolve({
              success: true,
              methodUsed: 'window',
              filename,
            })
          }
        }, 500)
        
        setTimeout(() => {
          clearInterval(checkInterval)
          if (!newWindow.closed) {
            newWindow.close()
          }
          resolve({
            success: true,
            methodUsed: 'window',
            filename,
          })
        }, 30000)
      }
    })
  }

  private async tryIframe(url: string, filename: string): Promise<Omit<DownloadResult, 'duration'>> {
    return new Promise((resolve) => {
      const iframe = document.createElement('iframe')
      iframe.style.display = 'none'
      iframe.src = url
      
      document.body.appendChild(iframe)
            iframe.onload = () => {
        setTimeout(() => {
          document.body.removeChild(iframe)
          resolve({
            success: true,
            methodUsed: 'iframe',
            filename,
          })
        }, 1000)
      }
            setTimeout(() => {
        if (document.body.contains(iframe)) {
          document.body.removeChild(iframe)
        }
        resolve({
          success: true,
          methodUsed: 'iframe',
          filename,
        })
      }, 10000)
    })
  }

  cancelAllDownloads(): void {
    this.activeDownloads.clear()
    toast.info('All downloads cancelled')
  }

  getActiveDownloadCount(): number {
    return this.activeDownloads.size
  }

  isDownloading(filename: string): boolean {
    return Array.from(this.activeDownloads.keys()).some(key => 
      key.includes(filename)
    )
  }
}
export const downloadManager = DownloadManager.getInstance()