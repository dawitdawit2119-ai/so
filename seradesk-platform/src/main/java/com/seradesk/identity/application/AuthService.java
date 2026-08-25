package com.seradesk.identity.application;

import com.seradesk.identity.AccessControlApi;
import com.seradesk.identity.application.port.DepartmentRepositoryPort;
import com.seradesk.identity.application.port.EmployeeRepositoryPort;
import com.seradesk.identity.application.port.OrganizationRepositoryPort;
import com.seradesk.identity.application.port.PasswordHasherPort;
import com.seradesk.identity.application.port.PositionAssignmentRepositoryPort;
import com.seradesk.identity.application.port.RoleAssignmentRepositoryPort;
import com.seradesk.identity.application.port.RoleRepositoryPort;
import com.seradesk.identity.application.port.SessionRepositoryPort;
import com.seradesk.identity.application.port.UserAccountRepositoryPort;
import com.seradesk.identity.domain.Employee;
import com.seradesk.identity.domain.Role;
import com.seradesk.identity.domain.RoleAssignment;
import com.seradesk.identity.domain.Session;
import com.seradesk.identity.domain.UserAccount;
import com.seradesk.core.context.RequestContextHolder;
import com.seradesk.core.error.ConflictException;
import com.seradesk.core.error.ForbiddenException;
import com.seradesk.core.error.InvalidRequestException;
import com.seradesk.core.error.NotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Collection;
import java.util.HexFormat;
import java.util.List;

/**
 * Authentication use cases: account registration, login (issuing a DB-backed
 * revocable session token), logout, and session management. Members of a
 * debarred organization are refused login — the legacy rule.
 */
@Service
public class AuthService {

    public static final String PERMISSION_MANAGE_ACCOUNTS = "identity.accounts.manage";
    private static final String ADMINISTRATOR_ROLE = "Administrator";

    private static final Duration SESSION_TTL = Duration.ofHours(12);
    private static final SecureRandom RANDOM = new SecureRandom();

    private final UserAccountRepositoryPort accounts;
    private final SessionRepositoryPort sessions;
    private final EmployeeRepositoryPort employees;
    private final PositionAssignmentRepositoryPort assignments;
    private final DepartmentRepositoryPort departments;
    private final OrganizationRepositoryPort organizations;
    private final RoleRepositoryPort roles;
    private final RoleAssignmentRepositoryPort roleAssignments;
    private final AccessControlApi accessControl;
    private final PasswordHasherPort passwordHasher;

    public AuthService(UserAccountRepositoryPort accounts, SessionRepositoryPort sessions,
                       EmployeeRepositoryPort employees, PositionAssignmentRepositoryPort assignments,
                       DepartmentRepositoryPort departments, OrganizationRepositoryPort organizations,
                       RoleRepositoryPort roles, RoleAssignmentRepositoryPort roleAssignments,
                       AccessControlApi accessControl, PasswordHasherPort passwordHasher) {
        this.accounts = accounts;
        this.sessions = sessions;
        this.employees = employees;
        this.assignments = assignments;
        this.departments = departments;
        this.organizations = organizations;
        this.roles = roles;
        this.roleAssignments = roleAssignments;
        this.accessControl = accessControl;
        this.passwordHasher = passwordHasher;
    }

    public record LoginResult(String token, String sessionId, String employeeId, Instant expiresAt) {
    }

    /**
     * One-time tenant bootstrap: creates the first employee and their login
     * account in a single step. Self-limiting — refuses as soon as any account
     * exists, so it is safe to leave the endpoint public.
     */
    @Transactional
    public UserAccount bootstrapFirstAccount(String displayName, String email, String password) {
        String tenantId = RequestContextHolder.required().tenantId();
        if (accounts.existsAny(tenantId)) {
            throw new ConflictException("bootstrap_already_completed",
                    "This tenant already has accounts; use the authenticated register endpoint");
        }
        if (password == null || password.length() < 8) {
            throw new InvalidRequestException("password_too_short",
                    "Password must be at least 8 characters");
        }
        Employee admin = employees.save(Employee.create(tenantId, displayName, null));

        // The first account gets the Administrator role (wildcard permission) so
        // it can build the rest of the tenant.
        Role adminRole = roles.findByName(tenantId, ADMINISTRATOR_ROLE)
                .orElseGet(() -> roles.save(Role.create(tenantId, ADMINISTRATOR_ROLE,
                        java.util.Set.of(Role.WILDCARD))));
        roleAssignments.save(RoleAssignment.of(tenantId, adminRole.id(),
                RoleAssignment.SUBJECT_EMPLOYEE, admin.id()));

        return accounts.save(UserAccount.create(tenantId, admin.id(), email, passwordHasher.hash(password)));
    }

    @Transactional
    public UserAccount register(String employeeId, String email, String password) {
        var context = RequestContextHolder.required();
        String tenantId = context.tenantId();
        accessControl.requirePermission(context.userId(), context.employeePositionId(),
                PERMISSION_MANAGE_ACCOUNTS);
        if (password == null || password.length() < 8) {
            throw new InvalidRequestException("password_too_short",
                    "Password must be at least 8 characters");
        }
        Employee employee = employees.findById(tenantId, employeeId)
                .orElseThrow(() -> NotFoundException.of("employee", employeeId));
        if (accounts.findByEmployeeId(tenantId, employeeId).isPresent()) {
            throw new ConflictException("account_already_exists",
                    "Employee already has a login account");
        }
        if (accounts.findByEmail(tenantId, email.toLowerCase().trim()).isPresent()) {
            throw new ConflictException("email_already_registered",
                    "An account with this email already exists");
        }
        return accounts.save(UserAccount.create(tenantId, employee.id(), email, passwordHasher.hash(password)));
    }

    @Transactional
    public LoginResult login(String email, String password) {
        String tenantId = RequestContextHolder.required().tenantId();
        UserAccount account = accounts.findByEmail(tenantId, email.toLowerCase().trim())
                .orElseThrow(AuthService::badCredentials);
        if (!passwordHasher.matches(password, account.passwordHash())) {
            throw badCredentials();
        }
        if (!account.isActive()) {
            throw new ForbiddenException("account_disabled", "This account is disabled");
        }
        Employee employee = employees.findById(tenantId, account.employeeId())
                .orElseThrow(() -> NotFoundException.of("employee", account.employeeId()));
        if (!employee.active()) {
            throw new ForbiddenException("employee_inactive", "This employee is deactivated");
        }
        assertOrganizationNotDebarred(tenantId, employee.id());

        String token = generateToken();
        Session session = sessions.save(Session.open(tenantId, account.id(), employee.id(),
                sha256(token), Instant.now().plus(SESSION_TTL)));
        return new LoginResult(token, session.id(), employee.id(), session.expiresAt());
    }

    @Transactional
    public void logout(String rawToken) {
        sessions.findByTokenHash(sha256(rawToken)).ifPresent(session -> {
            session.revoke();
            sessions.save(session);
        });
    }

    @Transactional(readOnly = true)
    public List<Session> mySessions(String employeeId) {
        return sessions.findActiveByEmployee(RequestContextHolder.required().tenantId(), employeeId);
    }

    @Transactional
    public void revokeSession(String sessionId) {
        String tenantId = RequestContextHolder.required().tenantId();
        Session session = sessions.findById(tenantId, sessionId)
                .orElseThrow(() -> NotFoundException.of("session", sessionId));
        session.revoke();
        sessions.save(session);
    }

    /** Privilege changes (e.g. delegation acceptance) force fresh logins for the affected employees. */
    @Transactional
    public void revokeAllSessionsFor(Collection<String> employeeIds) {
        sessions.revokeAllForEmployees(RequestContextHolder.required().tenantId(), employeeIds);
    }

    /**
     * The legacy rule "prevent login from debarred organization": if the
     * employee's active assignments resolve to a debarred organization, login
     * is refused.
     */
    private void assertOrganizationNotDebarred(String tenantId, String employeeId) {
        for (var assignment : assignments.findActiveByEmployee(tenantId, employeeId)) {
            boolean debarred = departments.findById(tenantId, assignment.departmentId())
                    .flatMap(dept -> organizations.findById(tenantId, dept.organizationId()))
                    .map(org -> org.isDebarred())
                    .orElse(false);
            if (debarred) {
                throw new ForbiddenException("organization_debarred",
                        "Your organization is currently debarred; login is not allowed");
            }
        }
    }

    private static InvalidRequestException badCredentials() {
        // One code for wrong email and wrong password — no account enumeration.
        return new InvalidRequestException("invalid_credentials", "Email or password is incorrect");
    }

    private static String generateToken() {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        return HexFormat.of().formatHex(bytes);
    }

    static String sha256(String value) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 unavailable", e);
        }
    }
}
