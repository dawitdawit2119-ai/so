package com.seradesk.identity.application.port;

import java.util.List;

/**
 * Closure-table operations for the department tree: constant-time subtree and
 * ancestry lookups regardless of depth, maintained on department creation.
 */
public interface DepartmentHierarchyPort {

    /** Index a new department under its parent (parent may be null for a root department). */
    void indexDepartment(String departmentId, String parentDepartmentId);

    /** All descendant department ids including the department itself. */
    List<String> subtreeIds(String departmentId);

    /** Ancestors from the department up to the root, nearest first, excluding itself. */
    List<String> ancestorIds(String departmentId);
}
