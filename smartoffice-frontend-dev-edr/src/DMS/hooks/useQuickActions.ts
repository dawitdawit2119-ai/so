/**
 * useQuickActions — event-based quick action bus.
 *
 * The sidebar menu dispatches a `dms:quick-action` CustomEvent on `window`.
 * The documents page listens for that event and opens the appropriate modal.
 * This avoids all race conditions between navigation and handler registration.
 */

export type QuickActionType = 'upload' | 'newFolder'
const PENDING_QUICK_ACTION_KEY = 'dms:pending-quick-action'

/** Dispatch a quick action event (called from the sidebar menu). */
export const fireQuickAction = (action: QuickActionType) => {
  try {
    sessionStorage.setItem(PENDING_QUICK_ACTION_KEY, action)
  } catch {
    // ignore storage unavailability
  }
  window.dispatchEvent(
    new CustomEvent<{ action: QuickActionType }>('dms:quick-action', {
      detail: { action },
    }),
  )
}

/**
 * Listen for quick action events on the page that handles them.
 * Pass a map of handlers — only the relevant one will be called.
 *
 * @example
 * useOnQuickAction({
 *   upload: () => openUploadModal(),
 *   newFolder: () => setOpenNewFolder(true),
 * })
 */
import { useEffect } from 'react'

export const useOnQuickAction = (handlers: {
  upload?: () => void
  newFolder?: () => void
}) => {
  useEffect(() => {
    const run = (action: QuickActionType | undefined) => {
      if (action === 'upload') handlers.upload?.()
      else if (action === 'newFolder') handlers.newFolder?.()
      if (action) {
        try {
          sessionStorage.removeItem(PENDING_QUICK_ACTION_KEY)
        } catch {
          // ignore storage unavailability
        }
      }
    }

    let pending: QuickActionType | undefined
    try {
      const raw = sessionStorage.getItem(PENDING_QUICK_ACTION_KEY)
      if (raw === 'upload' || raw === 'newFolder') pending = raw
    } catch {
      // ignore storage unavailability
    }
    if (pending) run(pending)

    const onEvent = (e: Event) => {
      const action = (e as CustomEvent<{ action: QuickActionType }>).detail?.action
      run(action)
    }

    window.addEventListener('dms:quick-action', onEvent)
    return () => window.removeEventListener('dms:quick-action', onEvent)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handlers.upload, handlers.newFolder])
}

// ---------------------------------------------------------------------------
// Legacy exports kept for backwards compatibility (no-ops now)
// ---------------------------------------------------------------------------
export const setPendingQuickAction = (_action: QuickActionType) => {
  // Replaced by fireQuickAction + navigation
}

export const useQuickActions = () => ({
  onUploadClick: null as null,
  onNewFolderClick: null as null,
})

export const useRegisterQuickActions = (_handlers: {
  onUploadClick?: () => void
  onNewFolderClick?: () => void
}) => {
  // No-op – replaced by useOnQuickAction in documents-page
}
