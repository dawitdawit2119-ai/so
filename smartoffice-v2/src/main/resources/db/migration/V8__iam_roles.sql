-- Roles & permissions: permission keys are open strings stored as a JSONB
-- array — new capabilities are data, never DDL. Assignments attach a role to
-- a POSITION (inherited by holders and active delegates) or an EMPLOYEE.

CREATE TABLE IF NOT EXISTS identity.roles (
    id          VARCHAR(64) PRIMARY KEY,
    tenant_id   VARCHAR(64)  NOT NULL,
    name        VARCHAR(255) NOT NULL,
    permissions JSONB        NOT NULL DEFAULT '[]',
    created_at  TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at  TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT uq_roles_tenant_name UNIQUE (tenant_id, name)
);

CREATE TABLE IF NOT EXISTS identity.role_assignments (
    id           VARCHAR(64) PRIMARY KEY,
    tenant_id    VARCHAR(64) NOT NULL,
    role_id      VARCHAR(64) NOT NULL REFERENCES identity.roles (id),
    subject_type VARCHAR(32) NOT NULL,
    subject_id   VARCHAR(64) NOT NULL,
    created_at   TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_role_assignments_subject
    ON identity.role_assignments (tenant_id, subject_id);
CREATE INDEX IF NOT EXISTS idx_role_assignments_role
    ON identity.role_assignments (tenant_id, role_id);
