-- Seed Initial Org Hierarchy Closure Relations
INSERT INTO iam.org_closure (ancestor_id, descendant_id, depth) VALUES
('unit-headquarters', 'unit-headquarters', 0),
('unit-headquarters', 'unit-it-department', 1),
('unit-headquarters', 'unit-hr-department', 1),
('unit-it-department', 'unit-it-department', 0),
('unit-hr-department', 'unit-hr-department', 0)
ON CONFLICT DO NOTHING;

-- Seed Initial Outbox Event for Diagnostics Demo
INSERT INTO outbox.events (id, event_name, aggregate_id, tenant_id, payload, status) VALUES
('evt-seed-1', 'SystemInitializedEvent', 'sys-1', 'tenant-default', '{"message": "SmartOffice v2 Platform Kernel Initialized"}', 'PUBLISHED')
ON CONFLICT DO NOTHING;
