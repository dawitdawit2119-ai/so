import React from 'react'
import { useTranslation } from 'react-i18next'
import { useErrorHandler } from '@/shared/hooks/useErrorHandler'
import { 
  getMySubFolders,
  type FolderHierarchyNode,
} from '@/DMS/api/folders.api'
import { pickName } from '../pages/_shared/utils'
import type { BrowseItem, BrowseResponse } from '../pages/_shared/types'
interface UseBrowseDataProps {
  currentFolderId: string | null
  pagination: {
    page: number
    limit: number
    search: string
    sortField: string
    sortDir: string
  }
}

export function useBrowseData({ currentFolderId, pagination }: UseBrowseDataProps) {
  const { t } = useTranslation()
  const { handleError } = useErrorHandler(t)
  const [loading, setLoading] = React.useState(false)
  const [items, setItems] = React.useState<BrowseItem[]>([])
  const [clientMode, setClientMode] = React.useState(false)
  const [allCache, setAllCache] = React.useState<BrowseItem[]>([])
  const [selected, setSelected] = React.useState<{
    kind: 'folder' | 'doc'
    id: string
  } | null>(null)

  const { page, limit, search, sortField, sortDir } = pagination

  const selectFolder = React.useCallback((id: string) => {
    setSelected({ kind: 'folder', id })
  }, [])

  const selectDoc = React.useCallback((id: string) => {
    setSelected({ kind: 'doc', id })
  }, [])

  const loadBrowse = React.useCallback(
    async (opts?: { forceClientMode?: boolean }) => {
      try {
        setLoading(true)

        const skip = (page - 1) * limit
        const take = limit

        const parentIdParam = currentFolderId || undefined

        if (!opts?.forceClientMode) {
          try {
            const res = (await getMySubFolders(parentIdParam, {
              skip,
              take,
              q: search.trim(),
              sort: sortField,
              sortDir,
            })) as unknown as BrowseResponse

            const items = Array.isArray(res?.items) ? res.items : []
            setItems(items)

            if (res?.pagination) {
console.log("res")
            } else {
              const count = Number(res?.count ?? items.length)
              console.log("count",count)
            }

            setClientMode(false)
            setAllCache([])
            return
          } catch (error) {
            console.warn('Server pagination failed, falling back to client mode:', error)
          }
        }

        const pageSize = 50
        let allItems: BrowseItem[] = []
        let discoveredTotal: number | null = null
        let currentSkip = 0

        while (true) {
          try {
            const res = (await getMySubFolders(parentIdParam, {
              skip: currentSkip,
              take: pageSize,
              q: search.trim(),
              sort: sortField,
              sortDir,
            })) as unknown as BrowseResponse

            const batchItems = Array.isArray(res?.items) ? res.items : []
            allItems.push(...batchItems)

            if (res?.pagination?.total) {
              discoveredTotal = res.pagination.total
            } else if (res?.count) {
              discoveredTotal = Number(res.count)
            }

            if (
              batchItems.length < pageSize ||
              (discoveredTotal && allItems.length >= discoveredTotal)
            ) {
              break
            }

            currentSkip += pageSize
          } catch (error) {
            console.error('Error fetching with skip:', currentSkip, error)
            break
          }
        }

        setClientMode(true)
        setAllCache(allItems)

        const start = (page - 1) * limit
        const end = start + limit
        const slicedItems = allItems.slice(start, end)

        setItems(slicedItems)
      } catch (e: any) {
        handleError(e)
        setItems([])
      } finally {
        setLoading(false)
      }
    },
    [currentFolderId, page, limit, search, sortField, sortDir, handleError]
  )

  const filteredFolders = React.useMemo(() => {
    let list = items.filter((x) => x?.type === 'folder')

    const q = search.trim().toLowerCase()
    if (q) {
      list = list.filter((f) =>
        pickName(f.name, '').toLowerCase().includes(q)
      )
    }

    list = [...list]
    list.sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1
      const nameA = pickName(a.name, '').toLowerCase()
      const nameB = pickName(b.name, '').toLowerCase()
      const updatedA = a.updatedAt || ''
      const updatedB = b.updatedAt || ''

      if (sortField === 'name') return dir * nameA.localeCompare(nameB)
      if (sortField === 'modified')
        return dir * updatedA.localeCompare(updatedB)
      if (sortField === 'size')
        return dir * ((a.size || 0) - (b.size || 0))
      return 0
    })

    return list
  }, [items, search, sortField, sortDir])

  const filteredDocs = React.useMemo(() => {
    let list = items.filter((x) => x?.type === 'document')

    const q = search.trim().toLowerCase()
    if (q) {
      list = list.filter((d) =>
        pickName(d.name, '').toLowerCase().includes(q)
      )
    }

    list = [...list]
    list.sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1
      const nameA = pickName(a.name, '').toLowerCase()
      const nameB = pickName(b.name, '').toLowerCase()
      const updatedA = a.updatedAt || ''
      const updatedB = b.updatedAt || ''
      const sizeA = a.fileSize || a.size || 0
      const sizeB = b.fileSize || b.size || 0

      if (sortField === 'name') return dir * nameA.localeCompare(nameB)
      if (sortField === 'modified')
        return dir * updatedA.localeCompare(updatedB)
      if (sortField === 'size') return dir * (sizeA - sizeB)
      return 0
    })

    return list
  }, [items, search, sortField, sortDir])

  const total = items.length

  return {
    loading,
    items,
    filteredFolders,
    filteredDocs,
    selected,
    clientMode,
    total,
    selectFolder,
    selectDoc,
    loadBrowse,
    setSelected,
  }
}