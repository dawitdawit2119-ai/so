/**
 * Shared kernel: cross-cutting building blocks every bounded context may use —
 * request context propagation, domain error hierarchy, transactional outbox,
 * plugin hooks, dynamic schema registry, and platform configuration.
 *
 * Each subpackage is exported as a Modulith named interface so bounded contexts
 * can use it; the kernel itself must never depend on a context.
 */
package com.smartoffice.kernel;
