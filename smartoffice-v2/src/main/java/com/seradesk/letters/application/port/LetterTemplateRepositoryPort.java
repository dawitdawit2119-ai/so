package com.seradesk.letters.application.port;

import com.seradesk.letters.domain.LetterTemplate;

import java.util.List;
import java.util.Optional;

public interface LetterTemplateRepositoryPort {

    LetterTemplate save(LetterTemplate template);

    Optional<LetterTemplate> findById(String tenantId, String id);

    List<LetterTemplate> findAll(String tenantId);

    /** Active templates for a department (empty departmentId = tenant-wide). */
    List<LetterTemplate> findActiveByDepartment(String tenantId, String departmentId);

    List<LetterTemplate> findActiveTenantWide(String tenantId);
}
