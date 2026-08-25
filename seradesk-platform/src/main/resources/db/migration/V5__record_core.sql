-- Record bounded context: official letters, approval flows, action audit, and
-- atomic reference-number counters. No foreign keys into other contexts'
-- schemas — organizational ids are opaque references resolved via the People
-- published API, never joined.

CREATE TABLE IF NOT EXISTS letters.letters (
    id                      VARCHAR(64) PRIMARY KEY,
    tenant_id               VARCHAR(64) NOT NULL,
    department_id           VARCHAR(64) NOT NULL,
    author_actor_id         VARCHAR(64) NOT NULL,
    author_position_id      VARCHAR(64) NOT NULL,
    letter_type             VARCHAR(64) NOT NULL,
    subject                 VARCHAR(255),
    body                    TEXT,
    reference_number        VARCHAR(128),
    status                  VARCHAR(40) NOT NULL,
    is_urgent               BOOLEAN     NOT NULL DEFAULT FALSE,
    is_confidential         BOOLEAN     NOT NULL DEFAULT FALSE,
    is_locked               BOOLEAN     NOT NULL DEFAULT FALSE,
    attributes              JSONB       NOT NULL DEFAULT '{}',
    created_at              TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at              TIMESTAMP WITH TIME ZONE NOT NULL,
    submitted_at            TIMESTAMP WITH TIME ZONE,
    submitted_at_ethiopian  VARCHAR(64),
    approved_at             TIMESTAMP WITH TIME ZONE,
    approved_at_ethiopian   VARCHAR(64),
    dispatched_at           TIMESTAMP WITH TIME ZONE,
    dispatched_at_ethiopian VARCHAR(64)
);
CREATE INDEX IF NOT EXISTS idx_letters_tenant_author ON letters.letters (tenant_id, author_actor_id);
CREATE INDEX IF NOT EXISTS idx_letters_tenant_status ON letters.letters (tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_letters_reference_number ON letters.letters (tenant_id, reference_number);

CREATE TABLE IF NOT EXISTS letters.approval_flows (
    id                           VARCHAR(64) PRIMARY KEY,
    tenant_id                    VARCHAR(64) NOT NULL,
    letter_id                    VARCHAR(64) NOT NULL REFERENCES letters.letters (id),
    current_approver_position_id VARCHAR(64) NOT NULL,
    is_active                    BOOLEAN     NOT NULL,
    on_review                    BOOLEAN     NOT NULL DEFAULT FALSE,
    review_started_at            TIMESTAMP WITH TIME ZONE,
    created_at                   TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at                   TIMESTAMP WITH TIME ZONE NOT NULL,
    completed_at                 TIMESTAMP WITH TIME ZONE,
    completed_by_actor_id        VARCHAR(64)
);
-- One live approval flow per letter, enforced by the database itself.
CREATE UNIQUE INDEX IF NOT EXISTS uq_approval_flows_active_letter
    ON letters.approval_flows (letter_id) WHERE is_active;
CREATE INDEX IF NOT EXISTS idx_approval_flows_approver
    ON letters.approval_flows (tenant_id, current_approver_position_id) WHERE is_active;

CREATE TABLE IF NOT EXISTS letters.approval_actions (
    id                   VARCHAR(64) PRIMARY KEY,
    tenant_id            VARCHAR(64) NOT NULL,
    letter_id            VARCHAR(64) NOT NULL REFERENCES letters.letters (id),
    flow_id              VARCHAR(64),
    actor_id             VARCHAR(64),
    position_id          VARCHAR(64),
    action               VARCHAR(40) NOT NULL,
    remark               TEXT,
    created_at           TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at_ethiopian VARCHAR(64)
);
CREATE INDEX IF NOT EXISTS idx_approval_actions_letter ON letters.approval_actions (tenant_id, letter_id);

-- Atomic per-(tenant, department, prefix, Ethiopian year) counters; a single
-- upsert ... RETURNING issues the next number race-free.
CREATE TABLE IF NOT EXISTS letters.reference_number_counters (
    tenant_id     VARCHAR(64) NOT NULL,
    department_id VARCHAR(64) NOT NULL,
    prefix        VARCHAR(64) NOT NULL,
    year          INT         NOT NULL,
    count         INT         NOT NULL,
    PRIMARY KEY (tenant_id, department_id, prefix, year)
);
