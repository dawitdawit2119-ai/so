export const getRefererDomain = (req: any) => {
	const referrer = req.get("referer");
	if (referrer) {
		const url = new URL(referrer);
		return `${url.protocol}//${url.hostname}`;
	}
	return null; // No referrer
};
