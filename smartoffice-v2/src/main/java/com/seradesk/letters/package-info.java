/**
 * Record bounded context: official letters (correspondence), their approval
 * workflow up the reporting line, reference numbering, and dispatch.
 *
 * Layering: {@code domain} is pure business logic, {@code application} holds
 * use cases and ports, {@code adapter} the REST/persistence implementations.
 * Organizational structure is resolved exclusively through
 * {@link com.seradesk.identity.OrgDirectoryApi} — never by querying People tables.
 */
package com.seradesk.letters;
