-- Booking context (with database-enforced conflict-free reservations) and the
-- Complaint context.

CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE IF NOT EXISTS reservations.resources (
    id            VARCHAR(64) PRIMARY KEY,
    tenant_id     VARCHAR(64)  NOT NULL,
    name          VARCHAR(255) NOT NULL,
    resource_type VARCHAR(64)  NOT NULL,
    department_id VARCHAR(64),
    is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
    attributes    JSONB        NOT NULL DEFAULT '{}',
    created_at    TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at    TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_booking_resources_tenant ON reservations.resources (tenant_id);

CREATE TABLE IF NOT EXISTS reservations.bookings (
    id                 VARCHAR(64) PRIMARY KEY,
    tenant_id          VARCHAR(64) NOT NULL,
    resource_id        VARCHAR(64) NOT NULL REFERENCES reservations.resources (id),
    booked_by_actor_id VARCHAR(64) NOT NULL,
    start_time         TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time           TIMESTAMP WITH TIME ZONE NOT NULL,
    status             VARCHAR(32) NOT NULL,
    purpose            VARCHAR(255),
    attributes         JSONB       NOT NULL DEFAULT '{}',
    created_at         TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at         TIMESTAMP WITH TIME ZONE NOT NULL,
    -- THE conflict-safety rule: two open bookings of the same resource can
    -- never overlap in time, even under concurrent inserts. The application
    -- translates violations (SQLSTATE 23P01) into HTTP 409.
    CONSTRAINT no_overlapping_bookings EXCLUDE USING GIST (
        resource_id WITH =,
        tstzrange(start_time, end_time) WITH &&
    ) WHERE (status = 'CONFIRMED')
);
CREATE INDEX IF NOT EXISTS idx_bookings_actor ON reservations.bookings (tenant_id, booked_by_actor_id);

CREATE SCHEMA IF NOT EXISTS complaints;

CREATE TABLE IF NOT EXISTS complaints.complaints (
    id            VARCHAR(64) PRIMARY KEY,
    tenant_id     VARCHAR(64)  NOT NULL,
    tracking_code VARCHAR(32)  NOT NULL,
    subject       VARCHAR(255) NOT NULL,
    description   TEXT         NOT NULL,
    department_id VARCHAR(64),
    status        VARCHAR(32)  NOT NULL,
    resolution    TEXT,
    attributes    JSONB        NOT NULL DEFAULT '{}',
    created_at    TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at    TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT uq_complaints_tracking UNIQUE (tenant_id, tracking_code)
);
CREATE INDEX IF NOT EXISTS idx_complaints_department
    ON complaints.complaints (tenant_id, department_id, status);
