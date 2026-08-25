package com.seradesk.identity.application;

import com.seradesk.identity.application.port.OrganizationRepositoryPort;
import com.seradesk.identity.domain.Organization;
import com.seradesk.identity.domain.event.IdentityEvents;
import com.seradesk.core.context.RequestContextHolder;
import com.seradesk.core.error.ConflictException;
import com.seradesk.core.error.NotFoundException;
import com.seradesk.core.outbox.TransactionalOutboxPublisher;
import com.seradesk.core.schema.SchemaRegistry;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class OrganizationService {

    /** Entity name organizations' dynamic attributes are declared under in the schema engine. */
    public static final String SCHEMA_ENTITY = "organization";
    public static final String PERMISSION_MANAGE_STRUCTURE = "identity.structure.manage";

    private final OrganizationRepositoryPort organizations;
    private final SchemaRegistry schemaRegistry;
    private final com.seradesk.identity.AccessControlApi accessControl;
    private final TransactionalOutboxPublisher outbox;

    public OrganizationService(OrganizationRepositoryPort organizations, SchemaRegistry schemaRegistry,
                               com.seradesk.identity.AccessControlApi accessControl,
                               TransactionalOutboxPublisher outbox) {
        this.organizations = organizations;
        this.schemaRegistry = schemaRegistry;
        this.accessControl = accessControl;
        this.outbox = outbox;
    }

    private void requireManage() {
        var context = RequestContextHolder.required();
        accessControl.requirePermission(context.userId(), context.employeePositionId(),
                PERMISSION_MANAGE_STRUCTURE);
    }

    @Transactional
    public Organization create(String name, Map<String, Object> attributes) {
        requireManage();
        String tenantId = RequestContextHolder.required().tenantId();
        if (organizations.existsByName(tenantId, name)) {
            throw new ConflictException("organization_name_already_exists",
                    "An organization named '" + name + "' already exists");
        }
        Map<String, Object> validated = schemaRegistry.validated(tenantId, SCHEMA_ENTITY, attributes);
        return organizations.save(Organization.create(tenantId, name, validated));
    }

    @Transactional(readOnly = true)
    public Organization get(String id) {
        String tenantId = RequestContextHolder.required().tenantId();
        return organizations.findById(tenantId, id)
                .orElseThrow(() -> NotFoundException.of("organization", id));
    }

    @Transactional(readOnly = true)
    public List<Organization> list() {
        return organizations.findAll(RequestContextHolder.required().tenantId());
    }

    @Transactional
    public Organization updateAttributes(String id, Map<String, Object> attributes) {
        requireManage();
        String tenantId = RequestContextHolder.required().tenantId();
        Organization organization = get(id);
        organization.updateAttributes(schemaRegistry.validated(tenantId, SCHEMA_ENTITY, attributes));
        return organizations.save(organization);
    }

    @Transactional
    public Organization activate(String id) {
        requireManage();
        Organization organization = get(id);
        organization.activate();
        return organizations.save(organization);
    }

    @Transactional
    public Organization debar(String id) {
        requireManage();
        Organization organization = get(id);
        organization.debar();
        Organization saved = organizations.save(organization);
        outbox.stage(IdentityEvents.OrganizationDebarred.NAME, "Organization", id,
                new IdentityEvents.OrganizationDebarred(id));
        return saved;
    }
}
