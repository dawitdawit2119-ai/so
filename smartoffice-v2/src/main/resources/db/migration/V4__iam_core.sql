-- IAM bounded context: organization structure, employees, assignments,
-- delegations — plus the kernel schema store for the zero-migration dynamic
-- field engine. Descriptive fields live in `attributes` JSONB; statuses are
-- open VARCHAR codes. Adding/removing business fields never needs DDL again.

CREATE SCHEMA IF NOT EXISTS kernel;

CREATE TABLE IF NOT EXISTS kernel.entity_schemas (
    tenant_id   VARCHAR(64)  NOT NULL,
    entity_name VARCHAR(128) NOT NULL,
    fields      JSONB        NOT NULL,
    updated_at  TIMESTAMP WITH TIME ZONE NOT NULL,
    PRIMARY KEY (tenant_id, entity_name)
);

CREATE TABLE IF NOT EXISTS iam.organizations (
    id         VARCHAR(64) PRIMARY KEY,
    tenant_id  VARCHAR(64)  NOT NULL,
    name       VARCHAR(255) NOT NULL,
    status     VARCHAR(32)  NOT NULL,
    attributes JSONB        NOT NULL DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT uq_organizations_tenant_name UNIQUE (tenant_id, name)
);
CREATE INDEX IF NOT EXISTS idx_organizations_tenant ON iam.organizations (tenant_id);

CREATE TABLE IF NOT EXISTS iam.departments (
    id                   VARCHAR(64) PRIMARY KEY,
    tenant_id            VARCHAR(64)  NOT NULL,
    organization_id      VARCHAR(64)  NOT NULL REFERENCES iam.organizations (id),
    parent_department_id VARCHAR(64)  REFERENCES iam.departments (id),
    name                 VARCHAR(255) NOT NULL,
    attributes           JSONB        NOT NULL DEFAULT '{}',
    created_at           TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at           TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_departments_tenant_org ON iam.departments (tenant_id, organization_id);

-- Closure table: one row per (ancestor, descendant) pair at any depth, so
-- subtree/ancestry queries are single indexed lookups.
CREATE TABLE IF NOT EXISTS iam.department_closure (
    ancestor_id   VARCHAR(64) NOT NULL,
    descendant_id VARCHAR(64) NOT NULL,
    depth         INT         NOT NULL,
    PRIMARY KEY (ancestor_id, descendant_id)
);
CREATE INDEX IF NOT EXISTS idx_department_closure_descendant ON iam.department_closure (descendant_id);

CREATE TABLE IF NOT EXISTS iam.positions (
    id                      VARCHAR(64) PRIMARY KEY,
    tenant_id               VARCHAR(64)  NOT NULL,
    department_id           VARCHAR(64)  NOT NULL REFERENCES iam.departments (id),
    reports_to_position_id  VARCHAR(64)  REFERENCES iam.positions (id),
    title                   VARCHAR(255) NOT NULL,
    is_active               BOOLEAN      NOT NULL DEFAULT TRUE,
    attributes              JSONB        NOT NULL DEFAULT '{}',
    created_at              TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at              TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_positions_tenant_department ON iam.positions (tenant_id, department_id);
CREATE INDEX IF NOT EXISTS idx_positions_reports_to ON iam.positions (reports_to_position_id);

CREATE TABLE IF NOT EXISTS iam.employees (
    id           VARCHAR(64) PRIMARY KEY,
    tenant_id    VARCHAR(64)  NOT NULL,
    display_name VARCHAR(255) NOT NULL,
    is_active    BOOLEAN      NOT NULL DEFAULT TRUE,
    attributes   JSONB        NOT NULL DEFAULT '{}',
    created_at   TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at   TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_employees_tenant ON iam.employees (tenant_id);
-- Expression index keeps dynamic-attribute email lookups fast.
CREATE INDEX IF NOT EXISTS idx_employees_email ON iam.employees (tenant_id, (attributes ->> 'email'));

CREATE TABLE IF NOT EXISTS iam.position_assignments (
    id            VARCHAR(64) PRIMARY KEY,
    tenant_id     VARCHAR(64) NOT NULL,
    employee_id   VARCHAR(64) NOT NULL REFERENCES iam.employees (id),
    position_id   VARCHAR(64) NOT NULL REFERENCES iam.positions (id),
    department_id VARCHAR(64) NOT NULL,
    status        VARCHAR(32) NOT NULL,
    start_date    TIMESTAMP WITH TIME ZONE NOT NULL,
    end_date      TIMESTAMP WITH TIME ZONE,
    attributes    JSONB       NOT NULL DEFAULT '{}',
    created_at    TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at    TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_position_assignments_employee ON iam.position_assignments (tenant_id, employee_id, status);
CREATE INDEX IF NOT EXISTS idx_position_assignments_position ON iam.position_assignments (tenant_id, position_id, status);

CREATE TABLE IF NOT EXISTS iam.position_delegations (
    id                          VARCHAR(64) PRIMARY KEY,
    tenant_id                   VARCHAR(64) NOT NULL,
    delegator_assignment_id     VARCHAR(64) NOT NULL REFERENCES iam.position_assignments (id),
    delegate_employee_id        VARCHAR(64) NOT NULL REFERENCES iam.employees (id),
    position_id                 VARCHAR(64) NOT NULL REFERENCES iam.positions (id),
    department_id               VARCHAR(64) NOT NULL,
    status                      VARCHAR(32) NOT NULL,
    start_date                  TIMESTAMP WITH TIME ZONE NOT NULL,
    end_date                    TIMESTAMP WITH TIME ZONE,
    delegation_letter_record_id VARCHAR(64),
    attributes                  JSONB       NOT NULL DEFAULT '{}',
    created_at                  TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at                  TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_position_delegations_position ON iam.position_delegations (tenant_id, position_id, status);
CREATE INDEX IF NOT EXISTS idx_position_delegations_delegate ON iam.position_delegations (tenant_id, delegate_employee_id);
