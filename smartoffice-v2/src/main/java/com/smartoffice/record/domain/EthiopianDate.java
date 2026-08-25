package com.smartoffice.record.domain;

import java.time.LocalDate;
import java.time.temporal.JulianFields;

/**
 * A date in the Ethiopian (Ge'ez) calendar, converted from the Gregorian
 * calendar via Julian Day Numbers — correct across new-year boundaries and
 * leap years (the legacy "subtract 8 from the year" shortcut was wrong for
 * dates between Meskerem 1 and December 31).
 *
 * Letter reference-number sequences reset per Ethiopian year, and every
 * lifecycle timestamp is stored with its Ethiopian rendering.
 */
public record EthiopianDate(int year, int month, int day) {

    /** Julian Day Number of the Ethiopic epoch (Amete Mihret). */
    private static final long ETHIOPIC_EPOCH_JDN = 1723856L;

    private static final String[] MONTH_NAMES = {
            "መስከረም", "ጥቅምት", "ኅዳር", "ታኅሣሥ", "ጥር", "የካቲት",
            "መጋቢት", "ሚያዝያ", "ግንቦት", "ሰኔ", "ሐምሌ", "ነሐሴ", "ጳጉሜን"
    };

    public static EthiopianDate of(LocalDate gregorian) {
        long jdn = gregorian.getLong(JulianFields.JULIAN_DAY);
        long offset = jdn - ETHIOPIC_EPOCH_JDN;
        long cycle = Math.floorDiv(offset, 1461);
        long r = Math.floorMod(offset, 1461);
        long n = (r % 365) + 365 * (r / 1460);
        int year = (int) (4 * cycle + (r / 365) - (r / 1460));
        int month = (int) (n / 30 + 1);
        int day = (int) (n % 30 + 1);
        return new EthiopianDate(year, month, day);
    }

    public String monthName() {
        return MONTH_NAMES[month - 1];
    }

    /** e.g. {@code ነሐሴ 19 ቀን 2018}. */
    public String format() {
        return monthName() + " " + day + " ቀን " + year;
    }
}
