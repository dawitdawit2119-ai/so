// CommonJS stub for the ESM-only file-type package, used during Jest tests.
module.exports = {
	fileTypeFromBuffer: async () => ({
		mime: "application/octet-stream",
		ext: "bin",
	}),
	fileTypeFromStream: async () => ({
		mime: "application/octet-stream",
		ext: "bin",
	}),
};
