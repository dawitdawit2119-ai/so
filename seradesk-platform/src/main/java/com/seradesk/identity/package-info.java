/**
 * People bounded context: organization structure (organizations, units, positions),
 * employees, employee-position assignments and delegations.
 *
 * Layering: {@code domain} is pure business logic (no framework imports),
 * {@code application} holds use cases and ports, {@code adapter} holds the REST
 * and persistence implementations. Other contexts may only use the types in
 * this root package ({@link com.seradesk.identity.OrgDirectoryApi} and its views)
 * — never the internals, and never this context's tables.
 */
package com.seradesk.identity;
