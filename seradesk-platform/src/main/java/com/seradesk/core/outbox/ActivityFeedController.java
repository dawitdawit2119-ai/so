package com.seradesk.core.outbox;

import com.seradesk.core.context.RequestContextHolder;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * The workspace activity feed — a business-level trail ("letter dispatched",
 * "delegation accepted"), read straight from the transactional outbox. Every
 * domain event is staged there exactly once per action, which makes it the
 * authoritative, zero-extra-writes source for "what happened here".
 */
@RestController
@RequestMapping("/api/v2/activity")
public class ActivityFeedController {

    private static final int MAX_LIMIT = 200;

    private final JdbcTemplate jdbc;

    public ActivityFeedController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public record ActivityEntry(String id, String eventName, String aggregateType,
                                String aggregateId, String userId, String payload,
                                String createdAt) {
    }

    @GetMapping
    public List<ActivityEntry> feed(@RequestParam(defaultValue = "50") int limit,
                                    @RequestParam(required = false) String eventPrefix) {
        String tenantId = RequestContextHolder.required().tenantId();
        int capped = Math.max(1, Math.min(limit, MAX_LIMIT));
        StringBuilder sql = new StringBuilder(
                "SELECT id, event_name, aggregate_type, aggregate_id, user_id, payload::text, created_at "
                        + "FROM outbox.events WHERE tenant_id = ?");
        if (eventPrefix != null && !eventPrefix.isBlank()) {
            sql.append(" AND event_name LIKE ?");
        }
        sql.append(" ORDER BY created_at DESC LIMIT ").append(capped);

        Object[] args = eventPrefix != null && !eventPrefix.isBlank()
                ? new Object[]{tenantId, eventPrefix.trim() + "%"}
                : new Object[]{tenantId};
        return jdbc.query(sql.toString(), (rs, rowNum) -> new ActivityEntry(
                rs.getString(1), rs.getString(2), rs.getString(3), rs.getString(4),
                rs.getString(5), rs.getString(6),
                rs.getTimestamp(7).toInstant().toString()), args);
    }
}
