package com.seradesk.identity.adapter.web;

import com.seradesk.identity.application.AuthService;
import com.seradesk.identity.domain.Session;
import com.seradesk.identity.domain.UserAccount;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v2/identity/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    public record RegisterRequest(@NotBlank String employeeId, @NotBlank @Email String email,
                                  @NotBlank String password) {
    }

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {
    }

    public record AccountResponse(String id, String employeeId, String email, String status) {
        static AccountResponse from(UserAccount account) {
            return new AccountResponse(account.id(), account.employeeId(), account.email(), account.status());
        }
    }

    public record LoginResponse(String token, String sessionId, String employeeId, String expiresAt) {
    }

    public record SessionResponse(String id, String status, String createdAt, String expiresAt) {
        static SessionResponse from(Session session) {
            return new SessionResponse(session.id(), session.status(),
                    session.createdAt().toString(), session.expiresAt().toString());
        }
    }

    public record BootstrapRequest(@NotBlank String displayName, @NotBlank @Email String email,
                                   @NotBlank String password) {
    }

    @PostMapping("/bootstrap")
    @ResponseStatus(HttpStatus.CREATED)
    public AccountResponse bootstrap(@Valid @RequestBody BootstrapRequest request) {
        return AccountResponse.from(authService.bootstrapFirstAccount(
                request.displayName(), request.email(), request.password()));
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AccountResponse register(@Valid @RequestBody RegisterRequest request) {
        return AccountResponse.from(
                authService.register(request.employeeId(), request.email(), request.password()));
    }

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        AuthService.LoginResult result = authService.login(request.email(), request.password());
        return new LoginResponse(result.token(), result.sessionId(), result.employeeId(),
                result.expiresAt().toString());
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(@RequestHeader("Authorization") String authorization) {
        if (authorization != null && authorization.startsWith("Bearer ")) {
            authService.logout(authorization.substring("Bearer ".length()).trim());
        }
    }

    @GetMapping("/sessions")
    public List<SessionResponse> mySessions(@RequestParam String employeeId) {
        return authService.mySessions(employeeId).stream().map(SessionResponse::from).toList();
    }

    @DeleteMapping("/sessions/{sessionId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void revoke(@PathVariable String sessionId) {
        authService.revokeSession(sessionId);
    }
}
