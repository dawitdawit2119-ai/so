package com.smartoffice.record.domain;

import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.assertEquals;

class EthiopianDateTest {

    @Test
    void ethiopianNewYear2018StartsOnSeptember11th2025() {
        EthiopianDate date = EthiopianDate.of(LocalDate.of(2025, 9, 11));
        assertEquals(2018, date.year());
        assertEquals(1, date.month());
        assertEquals(1, date.day());
        assertEquals("መስከረም", date.monthName());
    }

    @Test
    void dayBeforeNewYearIsPagume2017() {
        EthiopianDate date = EthiopianDate.of(LocalDate.of(2025, 9, 10));
        assertEquals(2017, date.year());
        assertEquals(13, date.month());
        assertEquals("ጳጉሜን", date.monthName());
    }

    @Test
    void convertsMidYearDateCorrectly() {
        // The legacy converter would have produced year 2018 with Gregorian month/day
        // passed through; the correct answer for 2026-08-25 is Nehase 19, 2018.
        EthiopianDate date = EthiopianDate.of(LocalDate.of(2026, 8, 25));
        assertEquals(2018, date.year());
        assertEquals(12, date.month());
        assertEquals(19, date.day());
        assertEquals("ነሐሴ 19 ቀን 2018", date.format());
    }

    @Test
    void gregorianJanuaryFallsInPriorEthiopianYearNumber() {
        // Jan 1 2026 is still Ethiopian year 2018 (started Sep 11 2025).
        EthiopianDate date = EthiopianDate.of(LocalDate.of(2026, 1, 1));
        assertEquals(2018, date.year());
        assertEquals(4, date.month());
        assertEquals(23, date.day());
    }
}
