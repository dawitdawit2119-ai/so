package com.seradesk.iam.application.port;

import com.seradesk.iam.domain.Organization;

import java.util.List;
import java.util.Optional;

public interface OrganizationRepositoryPort {

    Organization save(Organization organization);

    Optional<Organization> findById(String tenantId, String id);

    List<Organization> findAll(String tenantId);

    boolean existsByName(String tenantId, String name);
}
