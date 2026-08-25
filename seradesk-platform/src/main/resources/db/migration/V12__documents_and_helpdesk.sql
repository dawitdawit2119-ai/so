-- Documents context (drive: folders, versioned documents, sharing) and the
-- Helpdesk context (SLA tickets).

CREATE SCHEMA IF NOT EXISTS helpdesk;

CREATE TABLE IF NOT EXISTS documents.folders (
    id               VARCHAR(64) PRIMARY KEY,
    tenant_id        VARCHAR(64)  NOT NULL,
    owner_actor_id   VARCHAR(64)  NOT NULL,
    parent_folder_id VARCHAR(64)  REFERENCES documents.folders (id),
    name             VARCHAR(255) NOT NULL,
    deleted_at       TIMESTAMP WITH TIME ZONE,
    created_at       TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at       TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_folders_owner
    ON documents.folders (tenant_id, owner_actor_id, parent_folder_id);

CREATE TABLE IF NOT EXISTS documents.documents (
    id                VARCHAR(64) PRIMARY KEY,
    tenant_id         VARCHAR(64)  NOT NULL,
    owner_actor_id    VARCHAR(64)  NOT NULL,
    folder_id         VARCHAR(64)  REFERENCES documents.folders (id),
    name              VARCHAR(255) NOT NULL,
    active_version_id VARCHAR(64),
    deleted_at        TIMESTAMP WITH TIME ZONE,
    created_at        TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at        TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_documents_owner
    ON documents.documents (tenant_id, owner_actor_id, folder_id);
CREATE INDEX IF NOT EXISTS idx_documents_name
    ON documents.documents (tenant_id, lower(name));

CREATE TABLE IF NOT EXISTS documents.document_versions (
    id                  VARCHAR(64) PRIMARY KEY,
    tenant_id           VARCHAR(64) NOT NULL,
    document_id         VARCHAR(64) NOT NULL REFERENCES documents.documents (id),
    version_number      INT         NOT NULL,
    content_type        VARCHAR(128),
    size_bytes          BIGINT      NOT NULL,
    storage_key         VARCHAR(512) NOT NULL,
    status              VARCHAR(32) NOT NULL,
    created_by_actor_id VARCHAR(64),
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at          TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT uq_document_version UNIQUE (document_id, version_number)
);

CREATE TABLE IF NOT EXISTS documents.document_shares (
    id                  VARCHAR(64) PRIMARY KEY,
    tenant_id           VARCHAR(64) NOT NULL,
    document_id         VARCHAR(64) NOT NULL REFERENCES documents.documents (id),
    subject_type        VARCHAR(32) NOT NULL,
    subject_id          VARCHAR(64) NOT NULL,
    permission          VARCHAR(32) NOT NULL,
    created_by_actor_id VARCHAR(64),
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_document_shares_subject
    ON documents.document_shares (tenant_id, subject_id);
CREATE INDEX IF NOT EXISTS idx_document_shares_document
    ON documents.document_shares (tenant_id, document_id);

CREATE TABLE IF NOT EXISTS helpdesk.tickets (
    id                   VARCHAR(64) PRIMARY KEY,
    tenant_id            VARCHAR(64)  NOT NULL,
    requester_actor_id   VARCHAR(64)  NOT NULL,
    assignee_position_id VARCHAR(64),
    subject              VARCHAR(255) NOT NULL,
    description          TEXT         NOT NULL,
    priority             VARCHAR(32)  NOT NULL,
    status               VARCHAR(32)  NOT NULL,
    sla_due_at           TIMESTAMP WITH TIME ZONE NOT NULL,
    resolution           TEXT,
    created_at           TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at           TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_tickets_requester
    ON helpdesk.tickets (tenant_id, requester_actor_id);
CREATE INDEX IF NOT EXISTS idx_tickets_status ON helpdesk.tickets (tenant_id, status, sla_due_at);
