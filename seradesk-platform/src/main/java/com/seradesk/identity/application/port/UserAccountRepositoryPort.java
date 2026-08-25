package com.seradesk.identity.application.port;

import com.seradesk.identity.domain.UserAccount;

import java.util.Optional;

public interface UserAccountRepositoryPort {

    UserAccount save(UserAccount account);

    Optional<UserAccount> findById(String tenantId, String id);

    Optional<UserAccount> findByEmail(String tenantId, String email);

    Optional<UserAccount> findByEmployeeId(String tenantId, String employeeId);

    /** Whether ANY account exists for the tenant — gates the one-time bootstrap. */
    boolean existsAny(String tenantId);
}
