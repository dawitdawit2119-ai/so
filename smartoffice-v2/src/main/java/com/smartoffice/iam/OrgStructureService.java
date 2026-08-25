package com.smartoffice.iam;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class OrgStructureService {

    private final JdbcTemplate jdbcTemplate;

    public OrgStructureService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Transactional
    public void addUnitRelation(String ancestorId, String descendantId, int depth) {
        String sql = "INSERT INTO iam.org_closure (ancestor_id, descendant_id, depth) VALUES (?, ?, ?) ON CONFLICT DO NOTHING";
        jdbcTemplate.update(sql, ancestorId, descendantId, depth);
    }

    public List<String> getSubtreeUnitIds(String ancestorUnitId) {
        String sql = "SELECT descendant_id FROM iam.org_closure WHERE ancestor_id = ?";
        return jdbcTemplate.queryForList(sql, String.class, ancestorUnitId);
    }
}
