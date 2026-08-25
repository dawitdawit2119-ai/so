import { existsSync } from "fs";

const findChromeExecutablePath = (): string | undefined => {
	const candidates = [
		process.env.PUPPETEER_EXECUTABLE_PATH,
		process.env.CHROME_BIN,
		"/usr/bin/google-chrome",
		"/usr/bin/google-chrome-stable",
		"/usr/bin/chromium-browser",
		"/usr/bin/chromium",
		"/snap/bin/chromium",
		"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
		"C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
	].filter(Boolean) as string[];

	return candidates.find((path) => existsSync(path));
};

export const buildPuppeteerLaunchOptions = () => {
	const executablePath = findChromeExecutablePath();

	return {
		headless: "new" as const,
		args: [
			"--no-sandbox",
			"--disable-setuid-sandbox",
			"--disable-dev-shm-usage",
		],
		...(executablePath
			? { executablePath }
			: {
					channel: "chrome" as const,
				}),
	};
};
