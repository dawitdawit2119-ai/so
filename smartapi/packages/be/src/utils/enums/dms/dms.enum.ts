export enum EOcrLanguage {
	ENG = "eng",
	AMH = "amh",
	ENG_AMH = "eng+amh",
}

export type OcrLanguage = `${EOcrLanguage}`;

export enum EOcrStatus {
	PENDING = "pending",
	PROCESSING = "processing",
	DONE = "done",
	FAILED = "failed",
}
