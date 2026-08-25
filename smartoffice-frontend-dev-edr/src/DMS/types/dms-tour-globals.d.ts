export {}

declare global {
	interface Window {
		__dmsStartTour?: () => void
		__dmsResetTour?: () => void
		__dmsSetMobileNavOpen?: (open: boolean) => void
		__dmsIsMobileNavOpen?: () => boolean
		__dmsSetTourRunning?: (running: boolean) => void
		__dmsIsTourRunning?: () => boolean
	}
}
