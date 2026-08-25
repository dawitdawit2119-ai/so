package com.smartoffice.record.domain;

import java.time.DayOfWeek;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.OptionalLong;

/**
 * When does a waiting approval escalate? SLAs are measured in BUSINESS hours
 * (09:00–17:00, Monday–Friday), and thresholds are configured per department
 * as dynamic attributes — four combinations of urgent × on-review, absent or
 * zero meaning "escalation disabled for that combination". Pure domain logic.
 */
public final class EscalationPolicy {

    public static final int WORK_START_HOUR = 9;
    public static final int WORK_END_HOUR = 17;

    /** Department attribute names (dynamic schema — configurable per tenant, no migrations). */
    public static final String ATTR_ESCALATION_HOURS = "escalationHours";
    public static final String ATTR_URGENT_ESCALATION_HOURS = "urgentEscalationHours";
    public static final String ATTR_REVIEW_ESCALATION_HOURS = "reviewEscalationHours";
    public static final String ATTR_URGENT_REVIEW_ESCALATION_HOURS = "urgentReviewEscalationHours";

    private EscalationPolicy() {
    }

    /** Whole business hours elapsed between two instants in the given zone. */
    public static long businessHoursBetween(Instant from, Instant to, ZoneId zone) {
        if (!from.isBefore(to)) {
            return 0;
        }
        ZonedDateTime cursor = from.atZone(zone).truncatedTo(ChronoUnit.HOURS);
        ZonedDateTime end = to.atZone(zone);
        long hours = 0;
        while (cursor.isBefore(end)) {
            boolean weekday = cursor.getDayOfWeek() != DayOfWeek.SATURDAY
                    && cursor.getDayOfWeek() != DayOfWeek.SUNDAY;
            int hour = cursor.getHour();
            if (weekday && hour >= WORK_START_HOUR && hour < WORK_END_HOUR) {
                hours++;
            }
            cursor = cursor.plusHours(1);
        }
        return hours;
    }

    /**
     * The applicable threshold for a letter's urgency/review state, read from
     * the department's dynamic attributes. Empty = escalation disabled.
     */
    public static OptionalLong thresholdHours(Map<String, Object> departmentAttributes,
                                              boolean urgent, boolean onReview) {
        String key;
        if (urgent && onReview) {
            key = ATTR_URGENT_REVIEW_ESCALATION_HOURS;
        } else if (onReview) {
            key = ATTR_REVIEW_ESCALATION_HOURS;
        } else if (urgent) {
            key = ATTR_URGENT_ESCALATION_HOURS;
        } else {
            key = ATTR_ESCALATION_HOURS;
        }
        Object value = departmentAttributes == null ? null : departmentAttributes.get(key);
        if (value == null) {
            return OptionalLong.empty();
        }
        long hours;
        if (value instanceof Number number) {
            hours = number.longValue();
        } else {
            try {
                hours = Long.parseLong(String.valueOf(value).trim());
            } catch (NumberFormatException e) {
                return OptionalLong.empty();
            }
        }
        return hours <= 0 ? OptionalLong.empty() : OptionalLong.of(hours);
    }

    /** True when the waiting time has crossed the threshold. */
    public static boolean isBreached(Instant waitingSince, Instant now, ZoneId zone, long thresholdHours) {
        return businessHoursBetween(waitingSince, now, zone) >= thresholdHours;
    }
}
