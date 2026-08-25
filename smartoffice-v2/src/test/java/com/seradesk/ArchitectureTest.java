package com.seradesk;

import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.junit.AnalyzeClasses;
import com.tngtech.archunit.junit.ArchTest;
import com.tngtech.archunit.lang.ArchRule;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

/**
 * The build-breaking architecture gates. A change that violates clean layering
 * fails `mvn test` — it can never silently ship.
 */
@AnalyzeClasses(packages = "com.seradesk", importOptions = ImportOption.DoNotIncludeTests.class)
class ArchitectureTest {

    /** Domain cores stay pure: no Spring, no JPA, no adapters. */
    @ArchTest
    static final ArchRule domainIsFrameworkFree = noClasses()
            .that().resideInAPackage("..domain..")
            .should().dependOnClassesThat().resideInAnyPackage(
                    "org.springframework..", "jakarta.persistence..", "jakarta.servlet..",
                    "com.fasterxml.jackson..")
            .because("domain cores must be pure business logic with zero framework coupling");

    /** Domain never reaches outward into application or adapter layers. */
    @ArchTest
    static final ArchRule domainDoesNotDependOnOuterLayers = noClasses()
            .that().resideInAPackage("..domain..")
            .should().dependOnClassesThat().resideInAnyPackage("..application..", "..adapter..")
            .because("dependencies point inward: adapters -> application -> domain");

    /** Application layer talks to ports, never to concrete adapters. */
    @ArchTest
    static final ArchRule applicationDoesNotDependOnAdapters = noClasses()
            .that().resideInAPackage("..application..")
            .should().dependOnClassesThat().resideInAPackage("..adapter..")
            .because("use cases depend on port interfaces; adapters implement them (DIP)");

    /** Bounded contexts never touch each other's persistence internals. */
    @ArchTest
    static final ArchRule recordNeverTouchesIamInternals = noClasses()
            .that().resideInAPackage("com.seradesk.letters..")
            .should().dependOnClassesThat().resideInAnyPackage(
                    "com.seradesk.identity.domain..", "com.seradesk.identity.application..",
                    "com.seradesk.identity.adapter..")
            .because("cross-context access goes through the published API in com.seradesk.identity only");
}
