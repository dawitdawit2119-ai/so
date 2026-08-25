package com.seradesk.letters.application;

import com.seradesk.identity.DepartmentView;
import com.seradesk.identity.OrgDirectoryApi;
import com.seradesk.identity.PositionView;
import com.seradesk.core.context.RequestContext;
import com.seradesk.core.context.RequestContextHolder;
import com.seradesk.core.outbox.TransactionalOutboxPublisher;
import com.seradesk.letters.application.port.ApprovalActionRepositoryPort;
import com.seradesk.letters.application.port.ApprovalFlowRepositoryPort;
import com.seradesk.letters.application.port.OfficialLetterRepositoryPort;
import com.seradesk.letters.domain.ApprovalAction;
import com.seradesk.letters.domain.ApprovalFlow;
import com.seradesk.letters.domain.EscalationPolicy;
import com.seradesk.letters.domain.OfficialLetter;
import com.seradesk.letters.domain.event.LetterEvents;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.Instant;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;
import java.util.OptionalLong;
import java.util.UUID;

/**
 * The SLA worker: scans active approval flows and escalates any that have
 * waited past their department's threshold (in business hours) — moving the
 * letter one step up the reporting line, exactly what a chasing secretary
 * would do. Each flow is processed in its own transaction so one bad record
 * can never abort the whole sweep (a rule carried from the legacy system).
 */
@Service
public class EscalationService {

    private static final Logger log = LoggerFactory.getLogger(EscalationService.class);
    private static final ZoneId ADDIS_ABABA = ZoneId.of("Africa/Addis_Ababa");

    private final ApprovalFlowRepositoryPort flows;
    private final OfficialLetterRepositoryPort letters;
    private final ApprovalActionRepositoryPort actions;
    private final OrgDirectoryApi people;
    private final TransactionalOutboxPublisher outbox;
    private final TransactionTemplate transactionTemplate;

    public EscalationService(ApprovalFlowRepositoryPort flows, OfficialLetterRepositoryPort letters,
                             ApprovalActionRepositoryPort actions, OrgDirectoryApi people,
                             TransactionalOutboxPublisher outbox, TransactionTemplate transactionTemplate) {
        this.flows = flows;
        this.letters = letters;
        this.actions = actions;
        this.people = people;
        this.outbox = outbox;
        this.transactionTemplate = transactionTemplate;
    }

    @Scheduled(fixedDelayString = "${seradesk.escalation.scan-interval-ms:300000}")
    public void scan() {
        List<ApprovalFlow> active = flows.findAllActive();
        int escalated = 0;
        for (ApprovalFlow flow : active) {
            try {
                // Background work binds its own request context per tenant —
                // outbox events then carry the right tenant/correlation ids.
                RequestContextHolder.bind(new RequestContext(flow.tenantId(), null, null, null,
                        "escalation-" + UUID.randomUUID().toString().substring(0, 8)));
                Boolean did = transactionTemplate.execute(status -> escalateIfBreached(flow));
                if (Boolean.TRUE.equals(did)) {
                    escalated++;
                }
            } catch (Exception e) {
                log.error("Escalation check failed for flow {} [tenant={}] — continuing sweep",
                        flow.id(), flow.tenantId(), e);
            } finally {
                RequestContextHolder.clear();
            }
        }
        if (escalated > 0) {
            log.info("Escalation sweep: {} of {} active flows escalated", escalated, active.size());
        }
    }

    private boolean escalateIfBreached(ApprovalFlow flow) {
        OfficialLetter letter = letters.findById(flow.tenantId(), flow.letterId()).orElse(null);
        if (letter == null) {
            return false;
        }
        DepartmentView department = people.findDepartment(letter.departmentId()).orElse(null);
        if (department == null) {
            return false;
        }
        OptionalLong threshold = EscalationPolicy.thresholdHours(
                department.attributes(), letter.urgent(), flow.onReview());
        if (threshold.isEmpty()) {
            return false;
        }
        // The clock resets on every approver action; before any action it runs
        // from the flow's creation.
        Instant waitingSince = actions.findLatestByLetter(flow.tenantId(), flow.letterId())
                .map(ApprovalAction::createdAt)
                .orElse(flow.createdAt());
        Instant now = Instant.now();
        if (!EscalationPolicy.isBreached(waitingSince, now, ADDIS_ABABA, threshold.getAsLong())) {
            return false;
        }

        Optional<PositionView> next = people.findReportsToPosition(flow.currentApproverPositionId());
        if (next.isEmpty()) {
            // Already at the top of the reporting line — nowhere to escalate.
            return false;
        }
        String from = flow.currentApproverPositionId();
        long waited = EscalationPolicy.businessHoursBetween(waitingSince, now, ADDIS_ABABA);

        flow.moveTo(next.get().id());
        flows.save(flow);
        actions.save(ApprovalAction.of(flow.tenantId(), letter.id(), flow.id(), null, from,
                ApprovalAction.ESCALATE, "Escalated after " + waited + " business hours without action"));
        outbox.stage(LetterEvents.LetterEscalated.NAME, "OfficialLetter", letter.id(),
                new LetterEvents.LetterEscalated(letter.id(), flow.id(), from, next.get().id(), waited));
        log.info("Escalated letter {} from position {} to {} after {} business hours [tenant={}]",
                letter.id(), from, next.get().id(), waited, flow.tenantId());
        return true;
    }
}
