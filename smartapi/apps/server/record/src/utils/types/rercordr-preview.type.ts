import { TRecordTemplateType } from "@/so/utils/types/iam/record.type";

export type PdfRenderResult = {
	status: boolean;
	buffer: Buffer;
	error?: any;
	record?: TRecordTemplateType;
};
