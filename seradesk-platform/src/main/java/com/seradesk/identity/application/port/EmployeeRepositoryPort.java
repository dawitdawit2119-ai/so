package com.seradesk.identity.application.port;

import com.seradesk.identity.domain.Employee;

import java.util.List;
import java.util.Optional;

public interface EmployeeRepositoryPort {

    Employee save(Employee employee);

    Optional<Employee> findById(String tenantId, String id);

    List<Employee> findAll(String tenantId);

    /** Attribute-based lookup (dynamic fields), e.g. uniqueness checks on "email". */
    boolean existsByAttribute(String tenantId, String attributeName, String value);
}
