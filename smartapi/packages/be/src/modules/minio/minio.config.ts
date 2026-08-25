export type TMinioConfig = {
	endPoint: string | undefined;
	port: number;
	useSSL: boolean;
	accessKey: string | undefined;
	secretKey: string | undefined;
};

export const minioConfig: TMinioConfig = {
	endPoint: process.env.MINIO_ENDPOINT,
	port: Number.parseInt(process.env.MINIO_PORT || "9000"),
	useSSL: process.env.MINIO_USE_SSL === "true",
	accessKey: process.env.MINIO_ACCESS_KEY,
	secretKey: process.env.MINIO_SECRET_KEY,
};
