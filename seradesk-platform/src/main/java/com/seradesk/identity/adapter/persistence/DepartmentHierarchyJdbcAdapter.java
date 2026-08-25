package com.seradesk.identity.adapter.persistence;

import com.seradesk.identity.application.port.DepartmentHierarchyPort;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Closure-table implementation over {@code identity.department_closure}: every
 * (ancestor, descendant, depth) pair is materialized on insert, so subtree and
 * ancestry queries are single indexed lookups at any depth.
 */
@Component
class DepartmentHierarchyJdbcAdapter implements DepartmentHierarchyPort {

    private final JdbcTemplate jdbcTemplate;

    DepartmentHierarchyJdbcAdapter(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    @Transactional(propagation = Propagation.MANDATORY)
    public void indexDepartment(String departmentId, String parentDepartmentId) {
        // Self-reference at depth 0.
        jdbcTemplate.update(
                "INSERT INTO identity.department_closure (ancestor_id, descendant_id, depth) VALUES (?, ?, 0)",
                departmentId, departmentId);
        if (parentDepartmentId != null) {
            // Inherit every ancestor path of the parent, one level deeper.
            jdbcTemplate.update("""
                    INSERT INTO identity.department_closure (ancestor_id, descendant_id, depth)
                    SELECT ancestor_id, ?, depth + 1
                    FROM identity.department_closure
                    WHERE descendant_id = ?
                    """, departmentId, parentDepartmentId);
        }
    }

    @Override
    public List<String> subtreeIds(String departmentId) {
        return jdbcTemplate.queryForList(
                "SELECT descendant_id FROM identity.department_closure WHERE ancestor_id = ? ORDER BY depth",
                String.class, departmentId);
    }

    @Override
    public List<String> ancestorIds(String departmentId) {
        return jdbcTemplate.queryForList(
                "SELECT ancestor_id FROM identity.department_closure WHERE descendant_id = ? AND depth > 0 ORDER BY depth",
                String.class, departmentId);
    }
}
