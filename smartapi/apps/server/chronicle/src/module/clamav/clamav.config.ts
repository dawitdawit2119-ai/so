export const clamavConfig = {
	/** Set CLAMAV_SCAN_ENABLED=true to re-enable virus scanning on uploads. */
	scanEnabled: process.env.CLAMAV_SCAN_ENABLED === "true",
	clamscan: {
		removeInfected: true,
		quarantineInfected: false,
		scanLog: null,
		debugMode: false,
		fileList: null,
		scanRecursively: true,
		// clamdscan: {
		//   socket: '/var/run/clamav/clamd.ctl',
		//   timeout: 60000,
		//   localFallback: true,
		//   path: '/usr/bin/clamdscan',
		//   configFile: null,
		//   multiscan: true,
		//   reloadDb: false,
		// },
		clamdscan: {
			host: process.env.CLAMAV_HOST || "127.0.0.1",
			port: Number(process.env.CLAMAV_PORT) || 3310,
			timeout: 60000,
			localFallback: false,
			multiscan: true,
			reloadDb: false,
		},
		preference: "clamdscan",
	},
	fileUpload: {
		useTempFiles: true,
		tempFileDir: "/tmp/",
		createParentPath: true,
		limits: {
			fileSize: 10 * 1024 * 1024, // 10MB
		},
	},
	apiKey: process.env.CLAMAV_API_KEY || "your-generated-secret-key-here",
};
