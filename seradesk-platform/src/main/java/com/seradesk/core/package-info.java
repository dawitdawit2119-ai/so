/**
 * Shared core: cross-cutting building blocks every bounded context may use —
 * request context propagation, domain error hierarchy, transactional outbox,
 * plugin hooks, dynamic schema registry, and platform configuration.
 *
 * Each subpackage is exported as a Modulith named interface so bounded contexts
 * can use it; the core itself must never depend on a context.
 */
package com.seradesk.core;
