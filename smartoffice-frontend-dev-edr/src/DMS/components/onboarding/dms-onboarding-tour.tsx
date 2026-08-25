'use client'

import * as React from 'react'
import Joyride, {
	ACTIONS,
	EVENTS,
	STATUS,
	type CallBackProps,
	type Step,
} from 'react-joyride'
import { useLocation } from 'react-router-dom'
import { Lightbulb, ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { DMS_ACCENT } from '@/DMS/theme/dms-tokens'


type Props = {
	autoRun?: boolean
	version?: string
	force?: boolean
	stepsOverride?: Step[]
}

type TourMetaStep = {
	target: string
	title: string
	subtitle?: string
	description: React.ReactNode
}

const DEFAULT_VERSION = 'v1'
const LS_KEY = (version: string) => `dms:onboarding:tourSeen:${version}`
const MOBILE_MEDIA_QUERY = '(max-width: 767px)'
const TOUR_START_EVENT = 'dms:tour:start'

function safeGetItem(key: string) {
	try {
		return localStorage.getItem(key)
	} catch {
		return null
	}
}

function safeSetItem(key: string, value: string) {
	try {
		localStorage.setItem(key, value)
	} catch {
		// noop
	}
}

function safeRemoveItem(key: string) {
	try {
		localStorage.removeItem(key)
	} catch {
		// noop
	}
}

function isDarkMode() {
	if (typeof document === 'undefined') return false
	return document.documentElement.classList.contains('dark')
}

function isMobileViewport() {
	if (typeof window === 'undefined') return false
	return window.matchMedia(MOBILE_MEDIA_QUERY).matches
}

function findScrollViewportFor(el: HTMLElement): HTMLElement | null {
	let node: HTMLElement | null = el
	while (node) {
		const viewport = node.closest?.(
			'[data-radix-scroll-area-viewport]',
		) as HTMLElement | null
		if (viewport) return viewport
		node = node.parentElement
	}
	return null
}

function scrollTourTargetIntoMenu(target: string) {
	const el = document.querySelector(target) as HTMLElement | null
	if (!el) return

	const viewport = findScrollViewportFor(el)
	if (!viewport) return
	if (!viewport.contains(el)) return

	el.scrollIntoView({
		block: 'center',
		inline: 'nearest',
		behavior: 'smooth',
	})
}

function waitForTarget(target: string, attempts = 20, intervalMs = 80) {
	return new Promise<boolean>((resolve) => {
		let count = 0

		const tick = () => {
			if (document.querySelector(target)) {
				resolve(true)
				return
			}

			count += 1
			if (count >= attempts) {
				resolve(false)
				return
			}

			window.setTimeout(tick, intervalMs)
		}

		tick()
	})
}

const TOUR_STEPS: TourMetaStep[] = [
	{
		target: '[data-tour="dms-new"]',
		title: 'Create Something New',
		subtitle: 'Documents, drafts, templates',
		description: (
			<>
				Use <b>New</b> to create a document instantly, then start
				editing or uploading right away.
			</>
		),
	},
	{
		target: '[data-tour="dms-myfiles"]',
		title: 'My Files',
		subtitle: 'Your main library',
		description: (
			<>
				Everything you own lives here: folders, documents, and
				uploads. This is your default workspace.
			</>
		),
	},
	{
		target: '[data-tour="dms-recent"]',
		title: 'Recent',
		subtitle: 'Jump back instantly',
		description: (
			<>
				Pick up where you left off by opening your most recently viewed
				documents in one click.
			</>
		),
	},
	{
		target: '[data-tour="dms-favorites"]',
		title: 'Favorites',
		subtitle: 'Pin what matters',
		description: (
			<>
				Star important items so they stay easy to find, especially
				useful for frequently used templates.
			</>
		),
	},
	{
		target: '[data-tour="dms-sharing"]',
		title: 'Sharing',
		subtitle: 'Collaborate easily',
		description: (
			<>
				View documents shared with you and collaborate with your team
				without leaving your library.
			</>
		),
	},
	{
		target: '[data-tour="dms-tools"]',
		title: 'Tools & Activity',
		subtitle: 'Audit + versions + OCR',
		description: (
			<>
				Track activity, manage version history, and run OCR when you
				need searchable text from scans.
			</>
		),
	},
	{
		target: '[data-tour="dms-settings"]',
		title: 'Settings',
		subtitle: 'Configure document rules',
		description: (
			<>
				Set retention, size limits, and document templates in one
				place.
			</>
		),
	},
	{
		target: '[data-tour="dms-quick-upload"]',
		title: 'Quick Upload',
		subtitle: 'Fastest way in',
		description: (
			<>
				Upload files directly into your library with fewer clicks.
			</>
		),
	},
	{
		target: '[data-tour="dms-storage"]',
		title: 'Storage',
		subtitle: 'Know your limits',
		description: <>Monitor used and remaining storage before uploads.</>,
	},
	{
		target: '[data-tour="dms-help"]',
		title: 'Help & Support',
		subtitle: 'Replay this tour anytime',
		description: (
			<>
				Need a refresher? Restart the walkthrough anytime from Help &
				Support.
			</>
		),
	},
]

function TourCard({
	title,
	subtitle,
	children,
	step,
	total,
	onNext,
}: {
	title: string
	subtitle?: string
	children: React.ReactNode
	step: number
	total: number
	onNext?: () => void
}) {
	const { t } = useTranslation()

	return (
		<div className="w-[min(92vw,360px)]">
			<div className="flex items-start gap-3">
				<div className="mt-0.5 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-dms-accent/15 bg-dms-accent/15">
					<Lightbulb className="h-4 w-4 text-dms-accent" />
				</div>

				<div className="min-w-0 flex-1">
					<div className="flex items-center justify-between gap-3">
						<div className="text-sm font-semibold leading-5 text-slate-900 dark:text-slate-100">
							{title}
						</div>
						<div className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
							{step}/{total}
						</div>
					</div>
					{subtitle ? (
						<div className="mt-0.5 text-xs leading-4 text-slate-600 dark:text-slate-300">
							{subtitle}
						</div>
					) : null}
				</div>
			</div>

			<div className="mt-3 text-sm leading-5 text-slate-700 dark:text-slate-200">
				{children}
			</div>

			<div className="mt-3 flex items-center justify-between gap-3">
				<div className="text-[11px] leading-4 text-slate-500 dark:text-slate-400">
					{t('dms.documents.onboarding.tour.controls.tip', 'Tip: Replay anytime from')}{' '}
					<b className="text-slate-700 dark:text-slate-200">
						{t('dms.documents.onboarding.tour.controls.replay', 'Help & support')}
					</b>
					{t('dms.documents.onboarding.tour.controls.replayEnd', '.')}
				</div>

				<div
					onClick={onNext}
					className="hidden sm:flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
				>
					<span>{t('dms.documents.onboarding.tour.controls.next', 'Next')}</span>
					<ArrowRight className="h-3.5 w-3.5" />
				</div>
			</div>
		</div>
	)
}

export function DmsOnboardingTour({
	autoRun = true,
	version = DEFAULT_VERSION,
	force = false,
	stepsOverride,
}: Props) {
	const location = useLocation()
	const { t, i18n } = useTranslation()

	const uiLabels = React.useMemo(
		() => ({
			steps: {
				step1: {
					title: t(
						'dms.documents.onboarding.tour.steps.step1.title',
						'Create something new',
					),
					subtitle: t(
						'dms.documents.onboarding.tour.steps.step1.subtitle',
						'Documents, drafts, templates',
					),
					content: t(
						'dms.documents.onboarding.tour.steps.step1.content',
						'Use <b>New</b> to create a document instantly—then start editing or uploading right away.',
					),
				},
				step2: {
					title: t('dms.documents.onboarding.tour.steps.step2.title', 'My files'),
					subtitle: t(
						'dms.documents.onboarding.tour.steps.step2.subtitle',
						'Your main library',
					),
					content: t(
						'dms.documents.onboarding.tour.steps.step2.content',
						'Everything you own lives here: folders, documents, and uploads. This is your default workspace.',
					),
				},
				step3: {
					title: t('dms.documents.onboarding.tour.steps.step3.title', 'Recent'),
					subtitle: t(
						'dms.documents.onboarding.tour.steps.step3.subtitle',
						'Jump back instantly',
					),
					content: t(
						'dms.documents.onboarding.tour.steps.step3.content',
						'Pick up where you left off by opening your most recently viewed documents in one click.',
					),
				},
				step4: {
					title: t('dms.documents.onboarding.tour.steps.step4.title', 'Favorites'),
					subtitle: t(
						'dms.documents.onboarding.tour.steps.step4.subtitle',
						'Pin what matters',
					),
					content: t(
						'dms.documents.onboarding.tour.steps.step4.content',
						'Star important items so they stay easy to find—especially useful for frequently used templates.',
					),
				},
				step5: {
					title: t('dms.documents.onboarding.tour.steps.step5.title', 'Sharing'),
					subtitle: t(
						'dms.documents.onboarding.tour.steps.step5.subtitle',
						'Collaborate easily',
					),
					content: t(
						'dms.documents.onboarding.tour.steps.step5.content',
						'View documents shared with you and collaborate with your team without leaving your library.',
					),
				},
				step6: {
					title: t(
						'dms.documents.onboarding.tour.steps.step6.title',
						'Tools & activity',
					),
					subtitle: t(
						'dms.documents.onboarding.tour.steps.step6.subtitle',
						'Audit + versions + OCR',
					),
					content: t(
						'dms.documents.onboarding.tour.steps.step6.content',
						'Track activity, manage version history, and run OCR when you need searchable text from scans.',
					),
				},
				step7: {
					title: t(
						'dms.documents.onboarding.tour.steps.step7.title',
						'Quick Upload',
					),
					subtitle: t(
						'dms.documents.onboarding.tour.steps.step7.subtitle',
						'Fastest way in',
					),
					content: t(
						'dms.documents.onboarding.tour.steps.step7.content',
						'Upload files directly into your library with fewer clicks—perfect for dragging lots of documents in.',
					),
				},
				step8: {
					title: t('dms.documents.onboarding.tour.steps.step8.title', 'Storage'),
					subtitle: t(
						'dms.documents.onboarding.tour.steps.step8.subtitle',
						'Know your limits',
					),
					content: t(
						'dms.documents.onboarding.tour.steps.step8.content',
						'Monitor used space and remaining storage so uploads never surprise you.',
					),
				},
				step9: {
					title: t(
						'dms.documents.onboarding.tour.steps.step9.title',
						'Help & support',
					),
					subtitle: t(
						'dms.documents.onboarding.tour.steps.step9.subtitle',
						'Replay this tour anytime',
					),
					content: t(
						'dms.documents.onboarding.tour.steps.step9.content',
						'Need a refresher? Restart the walkthrough anytime—and share feedback if something feels unclear.',
					),
				},
			},
			controls: {
				back: t('dms.documents.onboarding.tour.controls.back', 'Back'),
				close: t('dms.documents.onboarding.tour.controls.close', 'Close'),
				last: t('dms.documents.onboarding.tour.controls.last', 'Finish'),
				next: t('dms.documents.onboarding.tour.controls.next', 'Next'),
				open: t('dms.documents.onboarding.tour.controls.open', 'Open'),
				skip: t('dms.documents.onboarding.tour.controls.skip', 'Skip'),
			},
		}),
		[t, i18n.language],
	)

	const isDms = force || location.pathname.startsWith('/dms')

	const [run, setRun] = React.useState(false)
	const [stepIndex, setStepIndex] = React.useState(0)
	const [dark, setDark] = React.useState(false)
	const [mobile, setMobile] = React.useState(false)
	const targetRetryRef = React.useRef<Record<number, number>>({})

	const handleNext = React.useCallback(() => {
		setStepIndex((prev) => prev + 1)
	}, [])

	React.useEffect(() => {
		if (typeof document === 'undefined') return

		const root = document.documentElement
		const updateDark = () => setDark(isDarkMode())
		updateDark()

		const observer = new MutationObserver(() => updateDark())
		observer.observe(root, { attributes: true, attributeFilter: ['class'] })
		return () => observer.disconnect()
	}, [])

	React.useEffect(() => {
		if (typeof window === 'undefined') return
		const media = window.matchMedia(MOBILE_MEDIA_QUERY)
		setMobile(media.matches)

		const onChange = (event: MediaQueryListEvent) => setMobile(event.matches)
		media.addEventListener('change', onChange)
		return () => media.removeEventListener('change', onChange)
	}, [])

	const steps: Step[] = React.useMemo(() => {
		if (stepsOverride?.length) return stepsOverride

		return [
			{
				target: '[data-tour="dms-new"]',
				placement: 'right',
				disableBeacon: true,
				content: (
					<TourCard
						title={uiLabels.steps.step1.title}
						subtitle={uiLabels.steps.step1.subtitle}
						step={1}
						total={9}
						onNext={handleNext}
					>
						<span
							dangerouslySetInnerHTML={{
								__html: uiLabels.steps.step1.content,
							}}
						/>
					</TourCard>
				),
			},
			{
				target: '[data-tour="dms-myfiles"]',
				placement: 'right',
				content: (
					<TourCard
						title={uiLabels.steps.step2.title}
						subtitle={uiLabels.steps.step2.subtitle}
						step={2}
						total={9}
						onNext={handleNext}
					>
						<span
							dangerouslySetInnerHTML={{
								__html: uiLabels.steps.step2.content,
							}}
						/>
					</TourCard>
				),
			},
			{
				target: '[data-tour="dms-recent"]',
				placement: 'right',
				content: (
					<TourCard
						title={uiLabels.steps.step3.title}
						subtitle={uiLabels.steps.step3.subtitle}
						step={3}
						total={9}
						onNext={handleNext}
					>
						<span
							dangerouslySetInnerHTML={{
								__html: uiLabels.steps.step3.content,
							}}
						/>
					</TourCard>
				),
			},
			{
				target: '[data-tour="dms-favorites"]',
				placement: 'right',
				content: (
					<TourCard
						title={uiLabels.steps.step4.title}
						subtitle={uiLabels.steps.step4.subtitle}
						step={4}
						total={9}
						onNext={handleNext}
					>
						<span
							dangerouslySetInnerHTML={{
								__html: uiLabels.steps.step4.content,
							}}
						/>
					</TourCard>
				),
			},
			{
				target: '[data-tour="dms-sharing"]',
				placement: 'right',
				content: (
					<TourCard
						title={uiLabels.steps.step5.title}
						subtitle={uiLabels.steps.step5.subtitle}
						step={5}
						total={9}
						onNext={handleNext}
					>
						<span
							dangerouslySetInnerHTML={{
								__html: uiLabels.steps.step5.content,
							}}
						/>
					</TourCard>
				),
			},
			{
				target: '[data-tour="dms-tools"]',
				placement: 'right',
				content: (
					<TourCard
						title={uiLabels.steps.step6.title}
						subtitle={uiLabels.steps.step6.subtitle}
						step={6}
						total={9}
						onNext={handleNext}
					>
						<span
							dangerouslySetInnerHTML={{
								__html: uiLabels.steps.step6.content,
							}}
						/>
					</TourCard>
				),
			},
			{
				target: '[data-tour="dms-quick-upload"]',
				placement: 'right',
				content: (
					<TourCard
						title={uiLabels.steps.step7.title}
						subtitle={uiLabels.steps.step7.subtitle}
						step={7}
						total={9}
						onNext={handleNext}
					>
						<span
							dangerouslySetInnerHTML={{
								__html: uiLabels.steps.step7.content,
							}}
						/>
					</TourCard>
				),
			},
			{
				target: '[data-tour="dms-storage"]',
				placement: 'right',
				content: (
					<TourCard
						title={uiLabels.steps.step8.title}
						subtitle={uiLabels.steps.step8.subtitle}
						step={8}
						total={9}
						onNext={handleNext}
					>
						<span
							dangerouslySetInnerHTML={{
								__html: uiLabels.steps.step8.content,
							}}
						/>
					</TourCard>
				),
			},
			{
				target: '[data-tour="dms-help"]',
				placement: 'right',
				content: (
					<TourCard
						title={uiLabels.steps.step9.title}
						subtitle={uiLabels.steps.step9.subtitle}
						step={9}
						total={9}
						onNext={handleNext}
					>
						<span
							dangerouslySetInnerHTML={{
								__html: uiLabels.steps.step9.content,
							}}
						/>
					</TourCard>
				),
			},
		]
	}, [stepsOverride, uiLabels, handleNext])

	const startTour = React.useCallback(
		async (resetSeen: boolean) => {
			if (resetSeen) safeRemoveItem(LS_KEY(version))

			const onMobile = isMobileViewport()
			if (onMobile) window.__dmsSetMobileNavOpen?.(true)

			window.__dmsSetTourRunning?.(true)
			setRun(false)
			setStepIndex(0)
			targetRetryRef.current = {}

			const firstTarget = steps[0]?.target
			if (typeof firstTarget === 'string') {
				await waitForTarget(firstTarget, onMobile ? 24 : 14, 80)
				scrollTourTargetIntoMenu(firstTarget)
			}

			window.setTimeout(() => setRun(true), onMobile ? 160 : 20)
		},
		[steps, version],
	)

	React.useEffect(() => {
		window.__dmsStartTour = () => {
			void startTour(false)
		}
		window.__dmsResetTour = () => {
			void startTour(true)
		}

		const onStartTourEvent = (event: Event) => {
			const resetSeen =
				event instanceof CustomEvent &&
				Boolean((event as CustomEvent<{ reset?: boolean }>).detail?.reset)
			void startTour(resetSeen)
		}

		window.addEventListener(TOUR_START_EVENT, onStartTourEvent)
		return () => {
			delete window.__dmsStartTour
			delete window.__dmsResetTour
			window.removeEventListener(TOUR_START_EVENT, onStartTourEvent)
			window.__dmsSetTourRunning?.(false)
		}
	}, [startTour])

	React.useEffect(() => {
		if (!autoRun || !isDms) return

		const seen = safeGetItem(LS_KEY(version))
		if (seen) return

		const timer = window.setTimeout(() => {
			void startTour(false)
		}, 360)

		return () => window.clearTimeout(timer)
	}, [autoRun, isDms, startTour, version])

	const stopTour = React.useCallback(
		(markAsSeen: boolean) => {
			if (markAsSeen) safeSetItem(LS_KEY(version), 'true')
			setRun(false)
			window.__dmsSetTourRunning?.(false)
		},
		[version],
	)

	const handleCallback = React.useCallback(
		(data: CallBackProps) => {
			const { action, index, status, step, type } = data

			if (type === EVENTS.STEP_BEFORE && step?.target) {
				scrollTourTargetIntoMenu(String(step.target))
			}

			if (type === EVENTS.TARGET_NOT_FOUND) {
				const retries = targetRetryRef.current[index] ?? 0
				if (retries < 6) {
					targetRetryRef.current[index] = retries + 1
					window.setTimeout(() => {
						setRun(false)
						window.setTimeout(() => {
							setStepIndex(index)
							setRun(true)
						}, 40)
					}, 100)
					return
				}

				targetRetryRef.current[index] = 0
				setStepIndex(index + 1)
				return
			}

			if (type === EVENTS.STEP_AFTER) {
				targetRetryRef.current[index] = 0
				const delta =
					action === ACTIONS.PREV
						? -1
						: action === ACTIONS.NEXT
							? 1
							: 0
				const nextIndex = Math.max(index + delta, 0)
				setStepIndex(nextIndex)
			}

			if (status === STATUS.FINISHED || status === STATUS.SKIPPED) {
				stopTour(true)
			}
		},
		[stopTour],
	)

	const locale = React.useMemo(
		() => ({
			back: uiLabels.controls.back,
			close: uiLabels.controls.close,
			last: uiLabels.controls.last,
			next: uiLabels.controls.next,
			open: uiLabels.controls.open,
			skip: uiLabels.controls.skip,
		}),
		[uiLabels.controls],
	)

	const styles = React.useMemo<React.ComponentProps<typeof Joyride>['styles']>(
		() => {
			const base = {
				options: { zIndex: 10000 },
				overlay: { zIndex: 9999 },
				spotlight: {
					borderRadius: 14,
					zIndex: 10001,
					backgroundColor: 'transparent',
					boxShadow: dark
						? '0 0 0 1px rgba(148,163,184,0.18), 0 0 0 9999px rgba(0,0,0,0.60)'
						: '0 0 0 1px rgba(15,23,42,0.18), 0 0 0 9999px rgba(15,23,42,0.38)',
				},
				tooltip: {
					borderRadius: 16,
					padding: 14,
					width: mobile ? 'calc(100vw - 24px)' : '360px',
					maxWidth: mobile ? 'calc(100vw - 24px)' : '92vw',
					boxShadow: dark
						? '0 0 0 1px rgba(148,163,184,0.14), 0 22px 70px rgba(0,0,0,0.60)'
						: '0 0 0 1px rgba(148,163,184,0.25), 0 22px 70px rgba(2,6,23,0.22)',
				},
				tooltipContainer: { textAlign: 'left' as const },
				buttonNext: {
					borderRadius: 12,
					padding: '10px 12px',
					fontWeight: 800,
				},
				buttonBack: {
					borderRadius: 12,
					padding: '10px 12px',
					fontWeight: 700,
				},
				buttonSkip: {
					borderRadius: 12,
					padding: '10px 12px',
					fontWeight: 700,
				},
				buttonClose: { display: 'none' },
			}

			if (dark) {
				return {
					...base,
					options: {
						...base.options,
						primaryColor: '#38BDF8',
						backgroundColor: '#0B1220',
						textColor: '#E5E7EB',
						arrowColor: '#0B1220',
						overlayColor: 'rgba(0,0,0,0.60)',
					},
				}
			}

			return {
				...base,
				options: {
					...base.options,
					primaryColor: DMS_ACCENT,
					backgroundColor: '#FFFFFF',
					textColor: '#0F172A',
					arrowColor: '#FFFFFF',
					overlayColor: 'rgba(15,23,42,0.40)',
				},
			}
		},
		[dark, mobile],
	)

	if (!isDms) return null

	return (
		<Joyride
			key={i18n.language}
			steps={steps}
			run={run}
			stepIndex={stepIndex}
			callback={handleCallback}
			continuous
			showSkipButton
			showProgress={false}
			disableOverlayClose
			hideCloseButton
			spotlightClicks
			spotlightPadding={12}
			disableScrolling
			scrollToFirstStep={false}
			disableScrollParentFix
			locale={locale}
			styles={styles}
		/>
	)
}