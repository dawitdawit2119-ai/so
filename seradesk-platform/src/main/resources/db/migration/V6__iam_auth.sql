-- People authentication: login accounts and DB-backed revocable sessions.

CREATE TABLE IF NOT EXISTS identity.user_accounts (
    id            VARCHAR(64) PRIMARY KEY,
    tenant_id     VARCHAR(64)  NOT NULL,
    employee_id   VARCHAR(64)  NOT NULL REFERENCES identity.employees (id),
    email         VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    status        VARCHAR(32)  NOT NULL,
    created_at    TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at    TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT uq_user_accounts_tenant_email UNIQUE (tenant_id, email),
    CONSTRAINT uq_user_accounts_tenant_employee UNIQUE (tenant_id, employee_id)
);

CREATE TABLE IF NOT EXISTS identity.sessions (
    id              VARCHAR(64) PRIMARY KEY,
    tenant_id       VARCHAR(64) NOT NULL,
    user_account_id VARCHAR(64) NOT NULL REFERENCES identity.user_accounts (id),
    employee_id     VARCHAR(64) NOT NULL REFERENCES identity.employees (id),
    -- SHA-256 of the token; raw tokens are never stored.
    token_hash      VARCHAR(64) NOT NULL UNIQUE,
    status          VARCHAR(32) NOT NULL,
    expires_at      TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at      TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_employee ON identity.sessions (tenant_id, employee_id, status);
