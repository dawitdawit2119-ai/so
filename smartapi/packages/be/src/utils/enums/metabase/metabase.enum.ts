export enum EMetabaseParameterType {
	DATE_PICKER = "date_picker",
	TIME_GROUPING = "time_grouping",
	LOCATION = "location",
	TEXT_OR_CATEGORY = "text_or_category",
	NUMBER = "number",
	BOOLEAN = "boolean",
	ID = "id",
}

export enum EMetabaseDateFilterOperator {
	MONTH_AND_YEAR = "month_and_year",
	QUARTER_AND_YEAR = "quarter_and_year",
	SINGLE_DATE = "single_date",
	DATE_RANGE = "date_range",
	RELATIVE_DATE = "relative_date",
	ALL_OPTIONS = "all_options",
}

export enum EMetabaseTimeGroupingOption {
	MINUTE = "minute",
	HOUR = "hour",
	DAY = "day",
	WEEK = "week",
	MONTH = "month",
	QUARTER = "quarter",
	YEAR = "year",
	MINUTE_OF_HOUR = "minute_of_hour",
	HOUR_OF_DAY = "hour_of_day",
	DAY_OF_WEEK = "day_of_week",
	DAY_OF_MONTH = "day_of_month",
	DAY_OF_YEAR = "day_of_year",
	WEEK_OF_YEAR = "week_of_year",
	MONTH_OF_YEAR = "month_of_year",
	QUARTER_OF_YEAR = "quarter_of_year",
}

export enum EMetabaseStringFilterOperator {
	IS = "is",
	IS_NOT = "is_not",
	CONTAINS = "contains",
	DOES_NOT_CONTAIN = "does_not_contain",
	STARTS_WITH = "starts_with",
	ENDS_WITH = "ends_with",
}

export enum EMetabaseNumberFilterOperator {
	EQUAL_TO = "equal_to",
	NOT_EQUAL_TO = "not_equal_to",
	BETWEEN = "between",
	GREATER_THAN_OR_EQUAL_TO = "greater_then_or_equal_to",
	LESS_THAN_OR_EQUAL_TO = "less_than_or_equal_to",
}

export enum EDashboardParams {
	POSITION = "position",
	EMPLOYEE = "employee",
}

export enum ELocale {
	AMHARIC = "am",
	ENGLISH = "en",
}
