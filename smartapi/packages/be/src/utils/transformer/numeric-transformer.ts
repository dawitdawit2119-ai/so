export const NumericTransformer = {
	to: (value?: number | null) => {
		if (value === null || value === undefined) return 0;
		return Number(value.toFixed(2));
	},
	from: (value?: string | number | null) =>
		value === null || value === undefined ? 0 : Number(value),
};
