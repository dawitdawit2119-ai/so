package com.seradesk.letters.application;

import com.seradesk.identity.AccessControlApi;
import com.seradesk.identity.ActorView;
import com.seradesk.identity.DepartmentView;
import com.seradesk.identity.OrgDirectoryApi;
import com.seradesk.identity.PositionView;
import com.seradesk.core.context.RequestContext;
import com.seradesk.core.context.RequestContextHolder;
import com.seradesk.core.error.ConflictException;
import com.seradesk.core.error.ForbiddenException;
import com.seradesk.core.error.InvalidRequestException;
import com.seradesk.core.error.NotFoundException;
import com.seradesk.core.outbox.TransactionalOutboxPublisher;
import com.seradesk.letters.application.port.ApprovalActionRepositoryPort;
import com.seradesk.letters.application.port.ApprovalFlowRepositoryPort;
import com.seradesk.letters.application.port.OfficialLetterRepositoryPort;
import com.seradesk.letters.application.port.ReferenceNumberPort;
import com.seradesk.letters.domain.ApprovalAction;
import com.seradesk.letters.domain.ApprovalFlow;
import com.seradesk.letters.domain.EthiopianDate;
import com.seradesk.letters.domain.OfficialLetter;
import com.seradesk.letters.domain.ReferenceNumbers;
import com.seradesk.letters.domain.event.LetterEvents;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;

/**
 * The standard approval workflow: a submitted letter climbs the reporting
 * line. Each APPROVE moves it to the position the current approver reports
 * to; at the top of the chain the letter is approved and can be dispatched
 * with a reference number. RETURN_FOR_ADJUSTMENT and REJECT close the flow.
 *
 * Guards carried from the legacy system: one active flow per letter, and the
 * actor must currently hold the position the flow is waiting on.
 */
@Service
public class ApprovalWorkflowService {

    public static final String PERMISSION_DISPATCH = "letters.dispatch";

    private static final ZoneId ADDIS_ABABA = ZoneId.of("Africa/Addis_Ababa");

    private final OfficialLetterRepositoryPort letters;
    private final ApprovalFlowRepositoryPort flows;
    private final ApprovalActionRepositoryPort actions;
    private final ReferenceNumberPort referenceNumbers;
    private final OrgDirectoryApi people;
    private final AccessControlApi accessControl;
    private final LetterService letterService;
    private final DeliveryService deliveryService;
    private final TransactionalOutboxPublisher outbox;

    public ApprovalWorkflowService(OfficialLetterRepositoryPort letters, ApprovalFlowRepositoryPort flows,
                                   ApprovalActionRepositoryPort actions, ReferenceNumberPort referenceNumbers,
                                   OrgDirectoryApi people, AccessControlApi accessControl,
                                   LetterService letterService, DeliveryService deliveryService,
                                   TransactionalOutboxPublisher outbox) {
        this.letters = letters;
        this.flows = flows;
        this.actions = actions;
        this.referenceNumbers = referenceNumbers;
        this.people = people;
        this.accessControl = accessControl;
        this.letterService = letterService;
        this.deliveryService = deliveryService;
        this.outbox = outbox;
    }

    @Transactional
    public ApprovalFlow submit(String letterId) {
        RequestContext context = RequestContextHolder.required();
        ActorView actor = letterService.requireActor(context);
        OfficialLetter letter = letterService.get(letterId);

        if (!actor.actorId().equals(letter.authorActorId())) {
            throw new ForbiddenException("only_author_can_submit", "Only the author may submit this letter");
        }
        flows.findActiveByLetter(context.tenantId(), letterId).ifPresent(existing -> {
            throw new ConflictException("active_approval_flow_already_exists",
                    "Letter already has an active approval flow");
        });

        PositionView firstApprover = people.findReportsToPosition(letter.authorPositionId())
                .orElseThrow(() -> new InvalidRequestException("no_approver_position_found",
                        "The author's position reports to no one — there is no approver to submit to"));

        letter.submit();
        letters.save(letter);
        ApprovalFlow flow = flows.save(ApprovalFlow.start(context.tenantId(), letterId, firstApprover.id()));
        actions.save(ApprovalAction.of(context.tenantId(), letterId, flow.id(), actor.actorId(),
                actor.positionId(), ApprovalAction.SUBMIT, null));
        outbox.stage(LetterEvents.LetterSubmitted.NAME, "OfficialLetter", letterId,
                new LetterEvents.LetterSubmitted(letterId, actor.actorId(), firstApprover.id()));
        return flow;
    }

    @Transactional
    public ApprovalFlow decide(String flowId, String action, String remark) {
        RequestContext context = RequestContextHolder.required();
        ActorView actor = letterService.requireActor(context);

        ApprovalFlow flow = flows.findById(context.tenantId(), flowId)
                .orElseThrow(() -> new NotFoundException("approval_flow_not_found",
                        "Approval flow " + flowId + " was not found"));
        if (!flow.active()) {
            throw new ConflictException("approval_flow_not_active", "This approval flow is already completed");
        }
        if (!people.actorHoldsPosition(actor.actorId(), flow.currentApproverPositionId())) {
            throw new ForbiddenException("actor_not_current_approver",
                    "You do not currently hold the position this letter is waiting on");
        }
        OfficialLetter letter = letterService.get(flow.letterId());

        switch (action) {
            case ApprovalAction.APPROVE -> approve(context, actor, flow, letter, remark);
            case ApprovalAction.RETURN_FOR_ADJUSTMENT -> returnForAdjustment(context, actor, flow, letter, remark);
            case ApprovalAction.REJECT -> reject(context, actor, flow, letter, remark);
            default -> throw new InvalidRequestException("unknown_approval_action",
                    "Unknown approval action '" + action + "' — expected APPROVE, RETURN_FOR_ADJUSTMENT, or REJECT");
        }
        actions.save(ApprovalAction.of(context.tenantId(), letter.id(), flow.id(), actor.actorId(),
                actor.positionId(), action, remark));
        return flows.save(flow);
    }

    @Transactional
    public OfficialLetter dispatch(String letterId, List<String> recipientPositionIds,
                                   List<String> ccPositionIds) {
        RequestContext context = RequestContextHolder.required();
        letterService.requireActor(context);
        accessControl.requirePermission(context.userId(), context.employeePositionId(),
                PERMISSION_DISPATCH);
        OfficialLetter letter = letterService.get(letterId);

        DepartmentView department = people.findDepartment(letter.departmentId())
                .orElseThrow(() -> NotFoundException.of("department", letter.departmentId()));
        String prefix = department.referenceNumberPrefix();
        if (prefix == null || prefix.isBlank()) {
            throw new InvalidRequestException("department_reference_number_prefix_not_set",
                    "Department '" + department.name() + "' has no reference-number prefix configured");
        }

        int ethiopianYear = EthiopianDate.of(LocalDate.now(ADDIS_ABABA)).year();
        int count = referenceNumbers.nextCount(context.tenantId(), letter.departmentId(), prefix, ethiopianYear);
        String referenceNumber = ReferenceNumbers.format(prefix, count, ethiopianYear);

        letter.dispatch(referenceNumber);
        OfficialLetter saved = letters.save(letter);
        actions.save(ApprovalAction.of(context.tenantId(), letterId, null,
                context.employeePositionId(), null, ApprovalAction.DISPATCH, referenceNumber));
        outbox.stage(LetterEvents.LetterDispatched.NAME, "OfficialLetter", letterId,
                new LetterEvents.LetterDispatched(letterId, referenceNumber));
        deliveryService.deliverDispatched(saved, context.employeePositionId(),
                recipientPositionIds, ccPositionIds);
        return saved;
    }

    /** The approval queue waiting on the acting position. */
    @Transactional(readOnly = true)
    public List<ApprovalFlow> myQueue() {
        RequestContext context = RequestContextHolder.required();
        ActorView actor = letterService.requireActor(context);
        return flows.findActiveByApproverPosition(context.tenantId(), actor.positionId());
    }

    @Transactional
    public ApprovalFlow startReview(String flowId) {
        RequestContext context = RequestContextHolder.required();
        ApprovalFlow flow = flows.findById(context.tenantId(), flowId)
                .orElseThrow(() -> new NotFoundException("approval_flow_not_found",
                        "Approval flow " + flowId + " was not found"));
        flow.startReview();
        return flows.save(flow);
    }

    private void approve(RequestContext context, ActorView actor, ApprovalFlow flow,
                         OfficialLetter letter, String remark) {
        var next = people.findReportsToPosition(flow.currentApproverPositionId());
        if (next.isPresent()) {
            String from = flow.currentApproverPositionId();
            flow.moveTo(next.get().id());
            outbox.stage(LetterEvents.LetterMoved.NAME, "OfficialLetter", letter.id(),
                    new LetterEvents.LetterMoved(letter.id(), flow.id(), from, next.get().id()));
        } else {
            // Top of the reporting line: final approval.
            letter.approve();
            letters.save(letter);
            flow.complete(actor.actorId());
            outbox.stage(LetterEvents.LetterApproved.NAME, "OfficialLetter", letter.id(),
                    new LetterEvents.LetterApproved(letter.id(), actor.actorId()));
        }
    }

    private void returnForAdjustment(RequestContext context, ActorView actor, ApprovalFlow flow,
                                     OfficialLetter letter, String remark) {
        letter.returnForAdjustment();
        letters.save(letter);
        flow.complete(actor.actorId());
        outbox.stage(LetterEvents.LetterReturned.NAME, "OfficialLetter", letter.id(),
                new LetterEvents.LetterReturned(letter.id(), actor.actorId(), remark));
    }

    private void reject(RequestContext context, ActorView actor, ApprovalFlow flow,
                        OfficialLetter letter, String remark) {
        letter.reject();
        letters.save(letter);
        flow.complete(actor.actorId());
        outbox.stage(LetterEvents.LetterRejected.NAME, "OfficialLetter", letter.id(),
                new LetterEvents.LetterRejected(letter.id(), actor.actorId(), remark));
    }
}
