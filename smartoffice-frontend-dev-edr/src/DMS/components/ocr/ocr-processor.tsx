"use client";

import {
	AlertCircle,
	Clock,
	ScanText,
	Wand2,
} from 'lucide-react'
import * as React from 'react'
import { useTranslation } from 'react-i18next'

import { Badge } from '@/shared/common/ui/badge'
import { Button } from '@/shared/common/ui/button'
import { Label } from '@/shared/common/ui/label'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/shared/common/ui/select'
import { Switch } from '@/shared/common/ui/switch'

interface OCRProcessorProps {
	isProcessing: boolean
	progress: number
	progressMessage: string
	language: 'eng' | 'amh'
	usePreprocess: boolean
	onLanguageChange: (lang: 'eng' | 'amh') => void
	onPreprocessChange: (enabled: boolean) => void
	onProcess: () => void
}

export function OCRProcessor({
	isProcessing,
	progress,
	progressMessage,
	language,
	usePreprocess,
	onLanguageChange,
	onPreprocessChange,
	onProcess,
}: OCRProcessorProps) {
	const { t } = useTranslation()

	const uiLabels = {
		language: t('dms.documents.ocr.language', 'Language'),
		selectLanguage: t('dms.documents.ocr.selectLanguage', 'Select language'),
		english: t('dms.documents.ocr.english', 'English'),
		best: t('dms.documents.ocr.best', 'Best'),
		amharic: t('dms.documents.ocr.amharic', 'Amharic'),
		beta: t('dms.documents.ocr.beta', 'Beta'),
		imageProcessing: t('dms.documents.ocr.imageProcessing', 'Image Processing'),
		smartPreprocess: t('dms.documents.ocr.smartPreprocess', 'Smart Preprocessing'),
		enhanceQuality: t('dms.documents.ocr.enhanceQuality', 'Enhance image for better accuracy'),
		processing: t('dms.documents.ocr.processing', 'Processing...'),
		extractTextAction: t('dms.documents.ocr.extractText', 'Extract Text'),
		limitationsTitle: t('dms.documents.ocr.limitationsTitle', 'Amharic OCR Limitations'),
		limitationsDesc: t(
			'dms.documents.ocr.limitationsDesc',
			'Amharic OCR is in beta and may have limited accuracy. For best results, use high-quality images with clear text.',
		),
		expectedTime: t('dms.documents.ocr.expectedTime', 'Expected Processing Time'),
		smallImages: t('dms.documents.ocr.smallImages', 'Small Images'),
		largeDocs: t('dms.documents.ocr.largeDocs', 'Large/Documents'),
	}

	return (
		<div className="space-y-6">
			<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
				<div className="space-y-2">
					<Label htmlFor="language-select">{uiLabels.language}</Label>
					<Select
						value={language}
						onValueChange={(value: 'eng' | 'amh') => onLanguageChange(value)}
						disabled={isProcessing}
					>
						<SelectTrigger id="language-select">
							<SelectValue placeholder={uiLabels.selectLanguage} />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="eng">
								<div className="flex items-center gap-2">
									<span>{uiLabels.english}</span>
									<Badge variant="outline" className="text-xs">
										{uiLabels.best}
									</Badge>
								</div>
							</SelectItem>
							<SelectItem value="amh">
								<div className="flex items-center gap-2">
									<span>{uiLabels.amharic}</span>
									<Badge variant="outline" className="text-xs">
										{uiLabels.beta}
									</Badge>
								</div>
							</SelectItem>
						</SelectContent>
					</Select>
				</div>

				<div className="space-y-2">
					<Label htmlFor="preprocess-toggle">{uiLabels.imageProcessing}</Label>
					<div className="flex items-center justify-between rounded-lg border border-dms-border bg-dms-surface p-4">
						<div className="flex items-center gap-3">
							<div className="rounded-md bg-[#E1F5FE] p-2">
								<Wand2 className="h-4 w-4 text-dms-accent" />
							</div>
							<div>
								<p className="text-sm font-medium text-dms-text-strong">
									{uiLabels.smartPreprocess}
								</p>
								<p className="text-xs text-dms-text-secondary">
									{uiLabels.enhanceQuality}
								</p>
							</div>
						</div>
						<Switch
							id="preprocess-toggle"
							checked={usePreprocess}
							onCheckedChange={onPreprocessChange}
							disabled={isProcessing}
						/>
					</div>
				</div>
			</div>

			<Button
				onClick={onProcess}
				disabled={isProcessing}
				className="w-full h-12 text-base"
				size="lg"
			>
				{isProcessing ? (
					<>
						<ScanText className="mr-2 h-5 w-5 animate-pulse" />
						{uiLabels.processing}
					</>
				) : (
					<>
						<ScanText className="mr-2 h-5 w-5" />
						{uiLabels.extractTextAction}
					</>
				)}
			</Button>

			{isProcessing && (
				<div className="space-y-3">
					<div className="flex items-center justify-between text-sm">
						<span className="font-medium text-dms-text-strong">{progressMessage}</span>
						<span className="text-dms-text-secondary">{progress}%</span>
					</div>
					<div className="h-2 overflow-hidden rounded-full bg-dms-surface-secondary">
						<div
							className="h-full bg-dms-accent transition-all duration-300"
							style={{ width: `${progress}%` }}
						/>
					</div>
				</div>
			)}

			{language === 'amh' && (
				<div className="rounded-lg border border-[#FFF4CE] bg-[#FFF4CE] p-4">
					<div className="flex items-start gap-3">
						<AlertCircle className="h-5 w-5 text-[#D83B01] flex-shrink-0 mt-0.5" />
						<div className="space-y-1">
							<p className="text-sm font-medium text-[#D83B01]">
								{uiLabels.limitationsTitle}
							</p>
							<p className="text-xs text-dms-text-secondary">
								{uiLabels.limitationsDesc}
							</p>
						</div>
					</div>
				</div>
			)}

			<div className="rounded-lg border border-dms-border bg-dms-bg p-4">
				<div className="flex items-center gap-2 mb-3">
					<Clock className="h-4 w-4 text-dms-text-secondary" />
					<span className="text-sm font-medium text-dms-text-strong">
						{uiLabels.expectedTime}
					</span>
				</div>
				<div className="grid grid-cols-2 gap-2">
					<div className="text-center">
						<div className="text-lg font-semibold text-dms-accent">5-15s</div>
						<div className="text-xs text-dms-text-secondary">{uiLabels.smallImages}</div>
					</div>
					<div className="text-center">
						<div className="text-lg font-semibold text-dms-accent">15-30s</div>
						<div className="text-xs text-dms-text-secondary">{uiLabels.largeDocs}</div>
					</div>
				</div>
			</div>
		</div>
	)
}