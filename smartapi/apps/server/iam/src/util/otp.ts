import { EOtpType } from "@/so/utils/enums/iam/otp.enum";

export function generateOTPMessage(payload: {
	baseUrl: string;
	email: string;
	otp: string;
	type: EOtpType;
	userId: string;
}) {
	if (payload.type === EOtpType.VERIFY_PHONE_NUMBER) {
		return `የስማርት ኦፊስ ሲስተም ሴኩሪቲ ማረጋገጫ ቁጥሮ ${payload.otp} ይህ ነዉ።እባክዎ ቁጥሩን ያስገቡ።`;
	}

	if (payload.type === EOtpType.MFA_LOGIN) {
		return `የስማርት ኦፊስ ሲስተም ሴኩሪቲ ማረጋገጫ ቁጥሮ ${payload.otp} ይህ ነዉ።እባክዎ ቁጥሩን ያስገቡ።`;
	}

	const route = generateOTPLink(payload);
	const message =
		payload.type === EOtpType.SET_PASSWORD
			? `ይህን ማስፈንጠርያ በመጠቀም የስማርት ቢሮ ተጠቃሚ ይሁኑ። ${route}`
			: `የስማርት ቢሮ የተጠቃሚነት የይለፍ ቃልዎን በዚህ ይለውጡ። ${route}`;
	return message;
}

export function generateOTPLink(payload: {
	baseUrl: string;
	email: string;
	otp?: string;
	type: EOtpType;
	userId: string;
}) {
	const FE_BASE_URL = payload.baseUrl ?? process.env.FE_BASE_URL;

	let route = `${FE_BASE_URL}/${payload.type === EOtpType.SET_PASSWORD ? "set-password" : "reset-password"}?email=${payload.email}&userId=${payload.userId}`;

	if (payload.otp) {
		route += `&verificationCode=${payload.otp}`;
	}

	return route;
}
