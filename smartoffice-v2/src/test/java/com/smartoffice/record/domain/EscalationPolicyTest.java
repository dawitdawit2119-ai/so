package com.smartoffice.record.domain;

import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Map;
import java.util.OptionalLong;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class EscalationPolicyTest {

    private static final ZoneId ZONE = ZoneId.of("Africa/Addis_Ababa");

    private static Instant at(int year, int month, int day, int hour) {
        return LocalDateTime.of(year, month, day, hour, 0).atZone(ZONE).toInstant();
    }

    @Test
    void countsOnlyBusinessHoursWithinOneDay() {
        // Tuesday 2026-08-25, 09:00 -> 17:00 = 8 business hours.
        assertEquals(8, EscalationPolicy.businessHoursBetween(
                at(2026, 8, 25, 9), at(2026, 8, 25, 17), ZONE));
        // Overnight hours don't count: Tue 15:00 -> Wed 11:00 = 2 + 2 = 4.
        assertEquals(4, EscalationPolicy.businessHoursBetween(
                at(2026, 8, 25, 15), at(2026, 8, 26, 11), ZONE));
    }

    @Test
    void weekendsDoNotCount() {
        // Friday 2026-08-28 16:00 -> Monday 2026-08-31 10:00 = 1 (Fri) + 1 (Mon).
        assertEquals(2, EscalationPolicy.businessHoursBetween(
                at(2026, 8, 28, 16), at(2026, 8, 31, 10), ZONE));
    }

    @Test
    void thresholdSelectionByUrgencyAndReviewState() {
        Map<String, Object> attrs = Map.of(
                "escalationHours", 24,
                "urgentEscalationHours", 4,
                "reviewEscalationHours", 48,
                "urgentReviewEscalationHours", 8);
        assertEquals(OptionalLong.of(24), EscalationPolicy.thresholdHours(attrs, false, false));
        assertEquals(OptionalLong.of(4), EscalationPolicy.thresholdHours(attrs, true, false));
        assertEquals(OptionalLong.of(48), EscalationPolicy.thresholdHours(attrs, false, true));
        assertEquals(OptionalLong.of(8), EscalationPolicy.thresholdHours(attrs, true, true));
    }

    @Test
    void absentOrZeroThresholdDisablesEscalation() {
        assertTrue(EscalationPolicy.thresholdHours(Map.of(), false, false).isEmpty());
        assertTrue(EscalationPolicy.thresholdHours(Map.of("escalationHours", 0), false, false).isEmpty());
        assertTrue(EscalationPolicy.thresholdHours(null, false, false).isEmpty());
    }

    @Test
    void numericStringsAreAccepted() {
        assertEquals(OptionalLong.of(12),
                EscalationPolicy.thresholdHours(Map.of("escalationHours", "12"), false, false));
    }

    @Test
    void breachRequiresCrossingTheThreshold() {
        Instant since = at(2026, 8, 25, 9);
        assertFalse(EscalationPolicy.isBreached(since, at(2026, 8, 25, 12), ZONE, 4));
        assertTrue(EscalationPolicy.isBreached(since, at(2026, 8, 25, 13), ZONE, 4));
    }
}
