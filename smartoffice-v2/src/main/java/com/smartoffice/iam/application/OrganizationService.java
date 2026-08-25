package com.smartoffice.iam.application;

import com.smartoffice.iam.application.port.OrganizationRepositoryPort;
import com.smartoffice.iam.domain.Organization;
import com.smartoffice.iam.domain.event.IamEvents;
import com.smartoffice.kernel.context.RequestContextHolder;
import com.smartoffice.kernel.error.ConflictException;
import com.smartoffice.kernel.error.NotFoundException;
import com.smartoffice.kernel.outbox.TransactionalOutboxPublisher;
import com.smartoffice.kernel.schema.SchemaRegistry;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class OrganizationService {

    /** Entity name organizations' dynamic attributes are declared under in the schema engine. */
    public static final String SCHEMA_ENTITY = "organization";

    private final OrganizationRepositoryPort organizations;
    private final SchemaRegistry schemaRegistry;
    private final TransactionalOutboxPublisher outbox;

    public OrganizationService(OrganizationRepositoryPort organizations, SchemaRegistry schemaRegistry,
                               TransactionalOutboxPublisher outbox) {
        this.organizations = organizations;
        this.schemaRegistry = schemaRegistry;
        this.outbox = outbox;
    }

    @Transactional
    public Organization create(String name, Map<String, Object> attributes) {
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
        String tenantId = RequestContextHolder.required().tenantId();
        Organization organization = get(id);
        organization.updateAttributes(schemaRegistry.validated(tenantId, SCHEMA_ENTITY, attributes));
        return organizations.save(organization);
    }

    @Transactional
    public Organization activate(String id) {
        Organization organization = get(id);
        organization.activate();
        return organizations.save(organization);
    }

    @Transactional
    public Organization debar(String id) {
        Organization organization = get(id);
        organization.debar();
        Organization saved = organizations.save(organization);
        outbox.stage(IamEvents.OrganizationDebarred.NAME, "Organization", id,
                new IamEvents.OrganizationDebarred(id));
        return saved;
    }
}
