-- Seed Default Test Employees, User Accounts, Organizations, Departments, Positions, and Position Assignments

-- 1. Employees
INSERT INTO identity.employees (id, tenant_id, display_name, is_active, attributes, created_at, updated_at) VALUES
('emp-admin-main', 'main', 'Admin User', true, '{"email": "admin@main.et"}', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('emp-admin-default', 'tenant-default', 'Default Admin', true, '{"email": "admin@tenant-default.et"}', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;

-- 2. User Accounts (password: password123)
INSERT INTO identity.user_accounts (id, tenant_id, employee_id, email, password_hash, status, created_at, updated_at) VALUES
('acc-admin-main', 'main', 'emp-admin-main', 'admin@main.et', '$2a$10$EIXZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'ACTIVE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('acc-admin-default', 'tenant-default', 'emp-admin-default', 'admin@tenant-default.et', '$2a$10$EIXZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'ACTIVE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;

-- 3. Organizations
INSERT INTO identity.organizations (id, tenant_id, name, status, attributes, created_at, updated_at) VALUES
('org-main-1', 'main', 'FDRE Executive Bureau', 'ACTIVE', '{}', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('org-default-1', 'tenant-default', 'General Operations Office', 'ACTIVE', '{}', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;

-- 4. Departments
INSERT INTO identity.departments (id, tenant_id, organization_id, parent_department_id, name, attributes, created_at, updated_at) VALUES
('dept-main-1', 'main', 'org-main-1', NULL, 'Executive Directorate', '{}', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('dept-default-1', 'tenant-default', 'org-default-1', NULL, 'General Administration', '{}', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;

-- 5. Department Closure
INSERT INTO identity.department_closure (ancestor_id, descendant_id, depth) VALUES
('dept-main-1', 'dept-main-1', 0),
('dept-default-1', 'dept-default-1', 0)
ON CONFLICT (ancestor_id, descendant_id) DO NOTHING;

-- 6. Positions
INSERT INTO identity.positions (id, tenant_id, department_id, reports_to_position_id, title, is_active, attributes, created_at, updated_at) VALUES
('pos-admin-main', 'main', 'dept-main-1', NULL, 'Director General', true, '{}', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('pos-admin-default', 'tenant-default', 'dept-default-1', NULL, 'Chief Executive', true, '{}', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;

-- 7. Position Assignments
INSERT INTO identity.position_assignments (id, tenant_id, employee_id, position_id, department_id, status, start_date, end_date, attributes, created_at, updated_at) VALUES
('pa-admin-main', 'main', 'emp-admin-main', 'pos-admin-main', 'dept-main-1', 'ACTIVE', CURRENT_TIMESTAMP, NULL, '{}', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('pa-admin-default', 'tenant-default', 'emp-admin-default', 'pos-admin-default', 'dept-default-1', 'ACTIVE', CURRENT_TIMESTAMP, NULL, '{}', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;
