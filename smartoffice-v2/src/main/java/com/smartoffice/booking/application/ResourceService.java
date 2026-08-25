package com.smartoffice.booking.application;

import com.smartoffice.booking.application.port.BookableResourceRepositoryPort;
import com.smartoffice.booking.domain.BookableResource;
import com.smartoffice.iam.AccessControlApi;
import com.smartoffice.kernel.context.RequestContextHolder;
import com.smartoffice.kernel.error.NotFoundException;
import com.smartoffice.kernel.schema.SchemaRegistry;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class ResourceService {

    public static final String SCHEMA_ENTITY = "bookableResource";
    public static final String PERMISSION_MANAGE_RESOURCES = "booking.resources.manage";

    private final BookableResourceRepositoryPort resources;
    private final SchemaRegistry schemaRegistry;
    private final AccessControlApi accessControl;

    public ResourceService(BookableResourceRepositoryPort resources, SchemaRegistry schemaRegistry,
                           AccessControlApi accessControl) {
        this.resources = resources;
        this.schemaRegistry = schemaRegistry;
        this.accessControl = accessControl;
    }

    private void requireManage() {
        var context = RequestContextHolder.required();
        accessControl.requirePermission(context.userId(), context.employeePositionId(),
                PERMISSION_MANAGE_RESOURCES);
    }

    @Transactional
    public BookableResource create(String name, String resourceType, String departmentId,
                                   Map<String, Object> attributes) {
        requireManage();
        String tenantId = RequestContextHolder.required().tenantId();
        Map<String, Object> validated = schemaRegistry.validated(tenantId, SCHEMA_ENTITY, attributes);
        return resources.save(BookableResource.create(tenantId, name, resourceType, departmentId, validated));
    }

    @Transactional(readOnly = true)
    public BookableResource get(String id) {
        String tenantId = RequestContextHolder.required().tenantId();
        return resources.findById(tenantId, id).orElseThrow(() -> NotFoundException.of("resource", id));
    }

    @Transactional(readOnly = true)
    public List<BookableResource> list() {
        return resources.findAll(RequestContextHolder.required().tenantId());
    }

    @Transactional
    public BookableResource activate(String id) {
        requireManage();
        BookableResource resource = get(id);
        resource.activate();
        return resources.save(resource);
    }

    @Transactional
    public BookableResource deactivate(String id) {
        requireManage();
        BookableResource resource = get(id);
        resource.deactivate();
        return resources.save(resource);
    }
}
