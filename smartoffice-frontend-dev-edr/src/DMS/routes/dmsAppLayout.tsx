import { Outlet, useLocation } from 'react-router-dom'
import { DynamicBreadcrumb } from '@/shared/components/ui/DynamicBreadcrumb'
import { TopBar } from '@/layout/TopBar'
import { useEffect, useState } from 'react'
import { DmsMenuLayout } from '../layout/dms-menu-layout'
import { Button } from '@/shared/common/ui/button'
import { ChevronLeft, ChevronRight, Menu } from 'lucide-react'
import { Sheet, SheetContent, SheetTrigger } from '@/shared/common/ui/sheet'
import { DmsThemeProvider } from '@/DMS/layout/DmsThemeProvider'
import { DmsOnboardingTour } from '../components/onboarding/dms-onboarding-tour'
import { DmsNotificationSocketBridge } from '../components/notifications/dms-notification-socket-bridge'

export const DmsAppLayout = () => {
	const { pathname } = useLocation()
	const isAuthPage = pathname === '/'

	const [mobileNavOpen, setMobileNavOpen] = useState(false)
	const [sidebarOpen, setSidebarOpen] = useState(true)
	const [tourRunning, setTourRunning] = useState(false)
	const toggleSidebar = () => setSidebarOpen((prev) => !prev)

	useEffect(() => {
		window.__dmsSetMobileNavOpen = setMobileNavOpen
		window.__dmsIsMobileNavOpen = () => mobileNavOpen
		window.__dmsSetTourRunning = setTourRunning
		window.__dmsIsTourRunning = () => tourRunning
		return () => {
			delete window.__dmsSetMobileNavOpen
			delete window.__dmsIsMobileNavOpen
			delete window.__dmsSetTourRunning
			delete window.__dmsIsTourRunning
		}
	}, [setMobileNavOpen, mobileNavOpen, setTourRunning, tourRunning])

	useEffect(() => {
		if (isAuthPage) return

		const prevHtmlOverflow = document.documentElement.style.overflow
		const prevBodyOverflow = document.body.style.overflow
		const prevHtmlHeight = document.documentElement.style.height
		const prevBodyHeight = document.body.style.height

		document.documentElement.style.overflow = 'hidden'
		document.body.style.overflow = 'hidden'
		document.documentElement.style.height = '100%'
		document.body.style.height = '100%'

		return () => {
			document.documentElement.style.overflow = prevHtmlOverflow
			document.body.style.overflow = prevBodyOverflow
			document.documentElement.style.height = prevHtmlHeight
			document.body.style.height = prevBodyHeight
		}
	}, [isAuthPage])

	if (isAuthPage) {
		return (
			<div className="min-h-screen w-full bg-dms-surface-secondary bg-dms-bg">
				<Outlet />
			</div>
		)
	}

	return (
		<DmsThemeProvider>
			<DmsNotificationSocketBridge />
			<div className="h-screen overflow-hidden bg-dms-bg text-dms-text flex flex-col">
				<div className="hidden md:block shrink-0">
					<TopBar />
				</div>

				<div className="flex-1 min-h-0 flex overflow-hidden">
					<aside
						className={[
							'hidden md:flex flex-col h-full min-h-0',
							'border-r border-dms-border',
							'bg-dms-sidebar',
							'transition-all duration-300',
							sidebarOpen ? 'w-64' : 'w-[72px]',
						].join(' ')}
					>
						<DmsMenuLayout
							collapsed={!sidebarOpen}
							mobileVariant="none"
						/>

						<div className="p-3 border-t border-dms-border shrink-0">
							<Button
								variant="ghost"
								size="icon"
								onClick={toggleSidebar}
								className="w-full flex items-center justify-center hover:bg-dms-hover"
							>
								{sidebarOpen ? (
									<>
										<ChevronLeft className="h-4 w-4" />
										<span className="sr-only">
											Collapse sidebar
										</span>
									</>
								) : (
									<>
										<ChevronRight className="h-4 w-4" />
										<span className="sr-only">
											Expand sidebar
										</span>
									</>
								)}
							</Button>
						</div>
					</aside>

					<main className="flex-1 min-w-0 h-full min-h-0 flex flex-col overflow-hidden bg-dms-bg">
						<div className="shrink-0 border-b border-dms-border bg-dms-surface">
							<div className="px-4 md:px-6 py-3 flex items-center gap-3">
								<div className="md:hidden">
									<Sheet
										open={mobileNavOpen}
										onOpenChange={(open) => {
											if (tourRunning && !open) return
											setMobileNavOpen(open)
										}}
									>
										<SheetTrigger asChild>
											<Button variant="ghost" size="icon">
												<Menu className="h-5 w-5" />
												<span className="sr-only">
													Open menu
												</span>
											</Button>
										</SheetTrigger>

										<SheetContent
											side="left"
											className="w-[280px] p-0 border-dms-border bg-dms-surface"
											onInteractOutside={(event) => {
												if (tourRunning)
													event.preventDefault()
											}}
											onEscapeKeyDown={(event) => {
												if (tourRunning)
													event.preventDefault()
											}}
											onPointerDownOutside={(event) => {
												if (tourRunning)
													event.preventDefault()
											}}
										>
											<DmsMenuLayout
												mobileVariant="drawer"
												onMobileNavigate={() =>
													setMobileNavOpen(false)
												}
											/>
										</SheetContent>
									</Sheet>
								</div>

								<div className="min-w-0 flex-1">
									<DynamicBreadcrumb />
								</div>
							</div>
						</div>

						<div className="flex-1 min-h-0 overflow-y-auto">
							<div className="px-4 md:px-6 pt-6 md:pt-10 pb-4">
								<Outlet />
							</div>
						</div>
					</main>
				</div>
			</div>
			<DmsOnboardingTour autoRun version="v1" />
		</DmsThemeProvider>
	)
}
