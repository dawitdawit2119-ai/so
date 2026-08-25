export type THealthStatus = "ok" | "degraded";

export type TProtocolHealth = {
	reqProtocol: string;
	forwardedProtocol: string | null;
	host: string | null;
};

export type TDbHealth = {
	ok: boolean;
	durationMs: number;
	error: string | null;
};

export type TMinioHealth = {
	ok: boolean;
	bucket: string | null;
	objectKey: string;
	existsBefore: boolean;
	uploadedNow: boolean;
	readable: boolean;
	error: string | null;
};

export type TDownstreamHealth = {
	name: string;
	envDefined: boolean;
	url: string | null;
	ok: boolean;
	statusCode: number | null;
	durationMs: number | null;
	error: string | null;
};

export type TClamavHealth = {
	configured: boolean;
	ok: boolean;
	host: string | null;
	port: number | null;
	durationMs: number | null;
	result: string | null;
	error: string | null;
};

export type THealthResponse = {
	status: THealthStatus;
	timestamp: string;
	app: string;
	protocol: TProtocolHealth;
	db: TDbHealth;
	minio: TMinioHealth;
	clamav: TClamavHealth | null;
	downstream: TDownstreamHealth[];
};

export type TDownstreamTarget = {
	name: string;
	baseUrl?: string;
};

export type TDiagnosticsModuleOptions = {
	appName: string;
	downstreamTargets?: TDownstreamTarget[];
	minioHealthObjectKey?: string;
	clamav?: {
		enabled: boolean;
		host?: string;
		port?: number;
		timeoutMs?: number;
	};
};
