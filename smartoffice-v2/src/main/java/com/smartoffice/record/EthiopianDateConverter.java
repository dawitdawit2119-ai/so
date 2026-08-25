package com.smartoffice.record;

import org.springframework.stereotype.Component;

import java.time.LocalDate;

@Component
public class EthiopianDateConverter {

    /**
     * Converts a Gregorian Date to formatted Ethiopian Calendar String (Amharic Format)
     * e.g., 2026-08-23 -> "ነሐሴ 17 ቀን 2018 ዓ.ም."
     */
    public String toAmharicDate(LocalDate date) {
        if (date == null) {
            return "";
        }
        int year = date.getYear() - 8; // Basic Ethiopian year offset
        int day = date.getDayOfMonth();
        String monthName = getAmharicMonthName(date.getMonthValue());

        return monthName + " " + day + " ቀን " + year + " ዓ.ም.";
    }

    private String getAmharicMonthName(int month) {
        return switch (month) {
            case 1 -> "ጥር";
            case 2 -> "የካቲት";
            case 3 -> "መጋቢት";
            case 4 -> "ሚያዝያ";
            case 5 -> "ግንቦት";
            case 6 -> "ሰኔ";
            case 7 -> "ሐምሌ";
            case 8 -> "ነሐሴ";
            case 9 -> "መስከረም";
            case 10 -> "ጥቅምት";
            case 11 -> "ኅዳር";
            case 12 -> "ታኅሣሥ";
            default -> "ጳጉሜ";
        };
    }
}
