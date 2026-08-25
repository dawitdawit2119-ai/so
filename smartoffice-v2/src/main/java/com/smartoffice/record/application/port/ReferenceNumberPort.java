package com.smartoffice.record.application.port;

/**
 * Issues the next reference-number count for (department, prefix, Ethiopian
 * year) — atomically, so concurrent dispatches can never receive the same
 * number (the legacy implementation read-then-incremented and was off by one).
 */
public interface ReferenceNumberPort {

    int nextCount(String tenantId, String departmentId, String prefix, int ethiopianYear);
}
