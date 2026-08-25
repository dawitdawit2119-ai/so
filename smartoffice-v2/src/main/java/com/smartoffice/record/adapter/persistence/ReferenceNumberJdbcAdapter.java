package com.smartoffice.record.adapter.persistence;

import com.smartoffice.record.application.port.ReferenceNumberPort;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Atomic counter per (tenant, department, prefix, Ethiopian year): a single
 * upsert increments and returns the new count, so concurrent dispatches can
 * never draw the same number and a fresh sequence starts at 1 — fixing the
 * legacy read-then-increment off-by-one.
 */
@Component
class ReferenceNumberJdbcAdapter implements ReferenceNumberPort {

    private final JdbcTemplate jdbcTemplate;

    ReferenceNumberJdbcAdapter(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    @Transactional(propagation = Propagation.MANDATORY)
    public int nextCount(String tenantId, String departmentId, String prefix, int ethiopianYear) {
        Integer count = jdbcTemplate.queryForObject("""
                INSERT INTO record.reference_number_counters (tenant_id, department_id, prefix, year, count)
                VALUES (?, ?, ?, ?, 1)
                ON CONFLICT (tenant_id, department_id, prefix, year)
                DO UPDATE SET count = reference_number_counters.count + 1
                RETURNING count
                """, Integer.class, tenantId, departmentId, prefix, ethiopianYear);
        if (count == null) {
            throw new IllegalStateException("Reference-number counter upsert returned no count");
        }
        return count;
    }
}
