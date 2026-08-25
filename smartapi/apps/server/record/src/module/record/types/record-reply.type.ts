import type { MinioFileOptions } from "@/so/modules/minio/minio.type";

export type CreateRecordReplyData = {
	recordId: string;
	recordContentId: string;
	comment?: string | null;
	employeePositionId: string;
	delegatorEmployeePositionId?: string | null;
	positionId: string;
	isWithDelegation: boolean;
	attachment?: MinioFileOptions | null;
	uploadedSuccessfully: boolean;
};

export type UpdateRecordReplyData = {
	comment?: string | null;
	attachment?: MinioFileOptions | null;
	uploadedSuccessfully: boolean;
};
