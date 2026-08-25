package com.smartoffice.kernel.outbox;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface OutboxEventRepository extends JpaRepository<OutboxEvent, String> {

    /**
     * Claims a batch of pending events for relay. {@code FOR UPDATE SKIP LOCKED}
     * keeps concurrent relay instances from double-publishing the same rows.
     */
    @Query(value = """
            SELECT * FROM outbox.events
            WHERE status = 'PENDING'
            ORDER BY created_at
            LIMIT :batchSize
            FOR UPDATE SKIP LOCKED
            """, nativeQuery = true)
    List<OutboxEvent> claimPendingBatch(@Param("batchSize") int batchSize);
}
