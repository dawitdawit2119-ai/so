import { EPlanTimeframe } from "./enums/performance/plan.enum";

const ethiopianDate = require("ethiopian-date");

const amharicMonths = [
	"መስከረም",
	"ጥቅምት",
	"ኅዳር",
	"ታኅሣሥ",
	"ጥር",
	"የካቲት",
	"መጋቢት",
	"ሚያዝያ",
	"ግንቦት",
	"ሰኔ",
	"ሐምሌ",
	"ነሐሴ",
	"ጳጉሜን",
];

export const formatEthiopianDateAmharic = async (
	timestamp: number,
	isDateOnly: boolean = false,
): Promise<string> => {
	// Convert to East Africa Time (UTC+3)
	const utcDate = new Date(timestamp);

	// 🛑 Don't shift here — let the helper do it
	const [year, month, day] = await ethiopianDate.toEthiopian(
		utcDate.getFullYear(),
		utcDate.getMonth() + 1,
		utcDate.getDate(),
	);

	const { hour, minute, period } = toEthiopianClockTimeWithMinutes(utcDate);

	const pad = (n: number) => n.toString().padStart(2, "0");
	if (isDateOnly) {
		return `${amharicMonths[month - 1]} ${pad(day)}/${year}`;
	}
	return `${amharicMonths[month - 1]} ${pad(day)}/${year} - ${pad(hour)}:${pad(minute)} ${period}`;
};

const gregorianTupleToDate = (dateTuple: number[]): Date => {
	const [year, month, day] = dateTuple;
	return new Date(year, month - 1, day);
};

export const toEthiopianClockTimeWithMinutes = (
	date: Date,
): {
	hour: number;
	minute: number;
	period: string;
} => {
	const local = new Date(date.getTime() + 3 * 60 * 60 * 1000);
	const westernHour = local.getHours();
	const minute = local.getMinutes();

	let ethiopianHour = (westernHour + 6) % 12;
	if (ethiopianHour === 0) ethiopianHour = 12;

	let period = "";
	if (westernHour >= 6 && westernHour < 12) {
		period = "ጠዋት";
	} else if (westernHour >= 12 && westernHour < 18) {
		period = "ከሰዓት";
	} else if (westernHour >= 18 && westernHour < 24) {
		period = "ማታ";
	} else {
		period = "ሌሊት";
	}

	return { hour: ethiopianHour, minute, period };
};

export const convertToEthiopianDate = async (
	timestamp: number,
): Promise<number[]> => {
	const date = new Date(timestamp);
	const [year, month, day] = await ethiopianDate.toEthiopian(
		date.getFullYear(),
		date.getMonth() + 1,
		date.getDate(),
	);
	const firstDayGregorian = await ethiopianDate.toGregorian(year, month, 1);

	const firstDayDate = new Date(
		firstDayGregorian[0],
		firstDayGregorian[1] - 1,
		firstDayGregorian[2],
	);

	let weekday = firstDayDate.getDay();

	if (weekday === 0) weekday = 7;

	const firstWeekdayOffset = weekday - 1;
	const week = Math.floor((day + firstWeekdayOffset - 1) / 7) + 1;
	return [year, month, day, week];
};

export const getEthiopianMonthAndWeek = async (timestamp: number) => {
	const date = new Date(timestamp);

	let [year, month, day] = await ethiopianDate.toEthiopian(
		date.getFullYear(),
		date.getMonth() + 1,
		date.getDate(),
	);

	const firstG = await ethiopianDate.toGregorian(year, month, 1);
	const firstDate = new Date(firstG[0], firstG[1] - 1, firstG[2]);
	let firstWeekday = firstDate.getDay();
	if (firstWeekday === 0) firstWeekday = 7;

	const lastDay = month === 13 ? 5 : 30;
	const lastG = await ethiopianDate.toGregorian(year, month, lastDay);
	const lastDate = new Date(lastG[0], lastG[1] - 1, lastG[2]);
	let lastWeekday = lastDate.getDay();
	if (lastWeekday === 0) lastWeekday = 7;

	const WEDNESDAY = 3;

	if (firstWeekday > WEDNESDAY && day <= 7 - (firstWeekday - 1)) {
		let prevMonth = month - 1;
		if (prevMonth === 0) prevMonth = 13;

		return { month: prevMonth, week: 5 };
	}

	if (lastWeekday < WEDNESDAY && day > lastDay - lastWeekday) {
		let nextMonth = month + 1;
		if (nextMonth === 14) nextMonth = 1;

		return { month: nextMonth, week: 1 };
	}

	const offset = firstWeekday - 1;
	const week = Math.floor((day + offset - 1) / 7) + 1;

	return { year, month, week };
};

export const convertToGregorianDate = (
	year: number,
	month: number,
	date: number,
) => {
	return ethiopianDate.toGregorian(year, month, date);
};

export const getEthiopianWeekRange = async (
	ethYear: number,
	ethMonth: number,
	ethWeek: number,
) => {
	const gregMonthStart = gregorianTupleToDate(
		ethiopianDate.toGregorian(ethYear, ethMonth, 1),
	);

	const jsDay = gregMonthStart.getDay();

	const mondayIndex = (jsDay + 6) % 7;

	const gregFirstMonday = new Date(gregMonthStart);
	gregFirstMonday.setDate(gregMonthStart.getDate() - mondayIndex);

	const gregWeekStart = new Date(gregFirstMonday);
	gregWeekStart.setDate(gregFirstMonday.getDate() + (ethWeek - 1) * 7);

	const gregWeekEnd = new Date(gregWeekStart);
	gregWeekEnd.setDate(gregWeekStart.getDate() + 6);

	const ethStart = ethiopianDate.toEthiopian(
		gregWeekStart.getFullYear(),
		gregWeekStart.getMonth() + 1,
		gregWeekStart.getDate(),
	);

	const ethEnd = ethiopianDate.toEthiopian(
		gregWeekEnd.getFullYear(),
		gregWeekEnd.getMonth() + 1,
		gregWeekEnd.getDate(),
	);

	return {
		ethiopian: {
			start: await formatEthiopianDateAmharic(gregWeekStart.getTime()),
			end: await formatEthiopianDateAmharic(gregWeekEnd.getTime()),
		},
		gregorian: {
			start: gregWeekStart,
			end: gregWeekEnd,
		},
		raw: {
			ethStart,
			ethEnd,
		},
	};
};

export const getEthiopianMonthRange = async (
	ethYear: number,
	ethMonth: number,
) => {
	const startDay = 1;
	const endDay = daysInEthiopianMonth(ethMonth, ethYear);

	const gregStart = gregorianTupleToDate(
		ethiopianDate.toGregorian(ethYear, ethMonth, startDay),
	);
	const gregEnd = gregorianTupleToDate(
		ethiopianDate.toGregorian(ethYear, ethMonth, endDay),
	);

	return {
		gregorian: {
			start: gregStart,
			end: gregEnd,
		},
		ethiopian: {
			start: await formatEthiopianDateAmharic(new Date(gregStart).getTime()),
			end: await formatEthiopianDateAmharic(new Date(gregEnd).getTime()),
		},
	};
};

export const getEthiopianYearRange = async (ethYear: number) => {
	const gregStart = gregorianTupleToDate(
		ethiopianDate.toGregorian(ethYear, 1, 1),
	);
	const gregEnd = gregorianTupleToDate(
		ethiopianDate.toGregorian(ethYear + 1, 1, 1),
	);
	gregEnd.setDate(gregEnd.getDate() - 1);

	return {
		gregorian: {
			start: gregStart,
			end: gregEnd,
		},
		ethiopian: {
			start: await formatEthiopianDateAmharic(new Date(gregStart).getTime()),
			end: await formatEthiopianDateAmharic(new Date(gregEnd).getTime()),
		},
	};
};

export const getEthiopianQuarterRange = async (
	ethYear: number,
	ethQuarter: number,
) => {
	const quarterMap = {
		1: {
			min: 11,
			max: 1,
		},
		2: {
			min: 2,
			max: 4,
		},
		3: {
			min: 5,
			max: 7,
		},
		4: {
			min: 8,
			max: 10,
		},
	};

	const gregStart = gregorianTupleToDate(
		ethiopianDate.toGregorian(
			ethQuarter === 1 ? ethYear - 1 : ethYear,
			quarterMap[ethQuarter].min,
			1,
		),
	);
	const gregEnd = gregorianTupleToDate(
		ethiopianDate.toGregorian(ethYear, quarterMap[ethQuarter].max, 30),
	);

	return {
		gregorian: {
			start: gregStart,
			end: gregEnd,
		},
		ethiopian: {
			start: await formatEthiopianDateAmharic(new Date(gregStart).getTime()),
			end: await formatEthiopianDateAmharic(new Date(gregEnd).getTime()),
		},
	};
};

export const getEthiopianDayRange = async (
	ethYear: number,
	ethMonth: number,
	ethDay: number,
) => {
	const gregStart = gregorianTupleToDate(
		ethiopianDate.toGregorian(ethYear, ethMonth, ethDay),
	);
	const gregEnd = gregorianTupleToDate(
		ethiopianDate.toGregorian(ethYear, ethMonth, ethDay),
	);

	return {
		gregorian: {
			start: gregStart,
			end: gregEnd,
		},
		ethiopian: {
			start: await formatEthiopianDateAmharic(new Date(gregStart).getTime()),
			end: await formatEthiopianDateAmharic(new Date(gregEnd).getTime()),
		},
	};
};

export const getEthiopianRange = async (
	type: EPlanTimeframe,
	{
		ethYear,
		ethQuarter,
		ethMonth,
		ethWeek,
		ethDay,
	}: {
		ethYear?: number;
		ethQuarter?: number;
		ethMonth?: number;
		ethWeek?: number;
		ethDay?: number;
	},
) => {
	switch (type) {
		case EPlanTimeframe.MONTHLY:
			return getEthiopianMonthRange(ethYear, ethMonth);
		case EPlanTimeframe.WEEKLY:
			return getEthiopianWeekRange(ethYear, ethMonth, ethWeek);
		case EPlanTimeframe.YEARLY:
			return getEthiopianYearRange(ethYear);
		case EPlanTimeframe.DAILY:
			return getEthiopianDayRange(ethYear, ethMonth, ethDay);
		case EPlanTimeframe.QUARTERLY:
			return getEthiopianQuarterRange(ethYear, ethQuarter);
	}
};

const daysInEthiopianMonth = (month: number, year: number) => {
	if (month === 13) return year % 4 === 3 ? 6 : 5;
	return 30;
};

const normalizeEthiopianDate = (year: number, month: number, day: number) => {
	while (day > daysInEthiopianMonth(month, year)) {
		day -= daysInEthiopianMonth(month, year);
		month++;
		if (month > 13) {
			month = 1;
			year++;
		}
	}
	return { year, month, day };
};

const addEthiopianDays = (
	year: number,
	month: number,
	day: number,
	addDays: number,
) => {
	return normalizeEthiopianDate(year, month, day + addDays);
};
