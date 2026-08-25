/**
 * Record bounded context: official letters (correspondence), their approval
 * workflow up the reporting line, reference numbering, and dispatch.
 *
 * Layering: {@code domain} is pure business logic, {@code application} holds
 * use cases and ports, {@code adapter} the REST/persistence implementations.
 * Organizational structure is resolved exclusively through
 * {@link com.smartoffice.iam.IamHierarchyApi} — never by querying IAM tables.
 */
package com.smartoffice.record;
