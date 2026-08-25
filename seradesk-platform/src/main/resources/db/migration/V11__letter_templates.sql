-- Letter template designer: free-form canvas layouts (JSON) per department,
-- and a reusable library of image assets (signatures, seals, stamps) whose
-- bytes live in object storage.

CREATE TABLE IF NOT EXISTS letters.letter_templates (
    id            VARCHAR(64) PRIMARY KEY,
    tenant_id     VARCHAR(64)  NOT NULL,
    -- NULL = tenant-wide default template
    department_id VARCHAR(64),
    name          VARCHAR(255) NOT NULL,
    layout        JSONB        NOT NULL DEFAULT '{}',
    status        VARCHAR(32)  NOT NULL,
    created_at    TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at    TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_letter_templates_department
    ON letters.letter_templates (tenant_id, department_id, status);

CREATE TABLE IF NOT EXISTS letters.template_assets (
    id           VARCHAR(64) PRIMARY KEY,
    tenant_id    VARCHAR(64)  NOT NULL,
    name         VARCHAR(255) NOT NULL,
    -- open string: SIGNATURE, SEAL, STAMP, LOGO, IMAGE, ...
    kind         VARCHAR(32)  NOT NULL,
    content_type VARCHAR(128),
    size_bytes   BIGINT       NOT NULL,
    storage_key  VARCHAR(512) NOT NULL,
    status       VARCHAR(32)  NOT NULL,
    uploaded_by  VARCHAR(64),
    created_at   TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at   TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_template_assets_tenant
    ON letters.template_assets (tenant_id, kind);
