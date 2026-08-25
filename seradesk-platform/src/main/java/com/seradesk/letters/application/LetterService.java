package com.seradesk.letters.application;

import com.seradesk.identity.ActorView;
import com.seradesk.identity.OrgDirectoryApi;
import com.seradesk.core.context.RequestContext;
import com.seradesk.core.context.RequestContextHolder;
import com.seradesk.core.error.InvalidRequestException;
import com.seradesk.core.error.NotFoundException;
import com.seradesk.core.schema.SchemaRegistry;
import com.seradesk.letters.application.port.ApprovalActionRepositoryPort;
import com.seradesk.letters.application.port.OfficialLetterRepositoryPort;
import com.seradesk.letters.domain.ApprovalAction;
import com.seradesk.letters.domain.OfficialLetter;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

/** Authoring use cases: draft, edit, flag, and read official letters. */
@Service
public class LetterService {

    public static final String SCHEMA_ENTITY = "officialLetter";

    private final OfficialLetterRepositoryPort letters;
    private final ApprovalActionRepositoryPort actions;
    private final OrgDirectoryApi people;
    private final SchemaRegistry schemaRegistry;

    public LetterService(OfficialLetterRepositoryPort letters, ApprovalActionRepositoryPort actions,
                         OrgDirectoryApi people, SchemaRegistry schemaRegistry) {
        this.letters = letters;
        this.actions = actions;
        this.people = people;
        this.schemaRegistry = schemaRegistry;
    }

    @Transactional
    public OfficialLetter createDraft(String letterType, String subject, String body,
                                      Map<String, Object> attributes) {
        RequestContext context = RequestContextHolder.required();
        ActorView author = requireActor(context);
        Map<String, Object> validated =
                schemaRegistry.validated(context.tenantId(), SCHEMA_ENTITY, attributes);
        return letters.save(OfficialLetter.draft(context.tenantId(), author.departmentId(),
                author.actorId(), author.positionId(), letterType, subject, body, validated));
    }

    @Transactional(readOnly = true)
    public OfficialLetter get(String id) {
        String tenantId = RequestContextHolder.required().tenantId();
        return letters.findById(tenantId, id).orElseThrow(() -> NotFoundException.of("letter", id));
    }

    @Transactional(readOnly = true)
    public List<OfficialLetter> mine() {
        RequestContext context = RequestContextHolder.required();
        ActorView actor = requireActor(context);
        return letters.findByAuthorActor(context.tenantId(), actor.actorId());
    }

    @Transactional
    public OfficialLetter updateContent(String id, String subject, String body) {
        OfficialLetter letter = get(id);
        letter.updateContent(subject, body);
        return letters.save(letter);
    }

    @Transactional
    public OfficialLetter updateAttributes(String id, Map<String, Object> attributes) {
        String tenantId = RequestContextHolder.required().tenantId();
        OfficialLetter letter = get(id);
        letter.updateAttributes(schemaRegistry.validated(tenantId, SCHEMA_ENTITY, attributes));
        return letters.save(letter);
    }

    @Transactional
    public OfficialLetter markUrgent(String id) {
        OfficialLetter letter = get(id);
        letter.markUrgent();
        return letters.save(letter);
    }

    @Transactional
    public OfficialLetter markConfidential(String id) {
        OfficialLetter letter = get(id);
        letter.markConfidential();
        return letters.save(letter);
    }

    @Transactional
    public OfficialLetter lock(String id) {
        OfficialLetter letter = get(id);
        letter.lock();
        return letters.save(letter);
    }

    @Transactional(readOnly = true)
    public List<ApprovalAction> history(String letterId) {
        get(letterId);
        return actions.findByLetter(RequestContextHolder.required().tenantId(), letterId);
    }

    /** Resolves the acting employee-position from the actor header via the People published API. */
    ActorView requireActor(RequestContext context) {
        String actorId = context.employeePositionId();
        if (actorId == null) {
            throw new InvalidRequestException("current_position_header_required",
                    "The " + RequestContext.HEADER_POSITION_ID + " header is required for letter actions");
        }
        ActorView actor = people.findActor(actorId)
                .orElseThrow(() -> NotFoundException.of("actor", actorId));
        if (!actor.active()) {
            throw new InvalidRequestException("actor_not_active",
                    "The acting position assignment/delegation is not active");
        }
        return actor;
    }
}
