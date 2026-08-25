import type { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import {
	ENotificationChannel,
	ENotificationStatus,
} from "../../entities/shared/notification.entity";

export type TSmsNotification = {
	channel: ENotificationChannel.SMS;
	to: string;
	text: string;
	callbackUrl: string;
	sourceId: string;
	sourceName: string;
	appKey: string;
};

export type TNotification = {
	recipientId?: string;
	employeePositionId?: string;
	positionId?: string;
	recipientPhoneNumber?: string;
	recipientEmail?: string;
	recipientName?: string;
	itemId?: string;
	itemType?: string;
	channel: ENotificationChannel;
	subject: LocaleValidationDto;
	content?: LocaleValidationDto;
	metadata?: Record<string, any>;
	status?: ENotificationStatus;
	errorMessage?: string;
	isSeen?: boolean;
	appKey: string;
};

export type TInAppReceiver = {
	id: string;
	name: string;
};

export type TInAppNotification = {
	channel: ENotificationChannel.IN_APP;
	message: string;
	appKey: string;
	sourceId: string;
	sourceName: string;
	sender: string;
	senderId: string;
	subject: string;
	receivers: TInAppReceiver[];
	data: any;
	url: string;
	isExternalUrl: boolean;
};

export type TEmailNotification = {
	channel: ENotificationChannel.EMAIL;
	recipientEmail: string;
	recipientName?: string;
	subject: LocaleValidationDto;
	content?: LocaleValidationDto;
	appKey: string;
};
