package com.smartoffice;

import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;
import org.springframework.modulith.docs.Documenter;

public class ModulithVerificationTest {

    @Test
    void verifyModuleStructure() {
        ApplicationModules modules = ApplicationModules.of(SmartOfficeApplication.class);
        
        // Print modules to stdout
        modules.forEach(System.out::println);

        // Verify module boundaries and cyclic dependencies
        modules.verify();
    }

    @Test
    void createModuleDocumentation() {
        ApplicationModules modules = ApplicationModules.of(SmartOfficeApplication.class);
        new Documenter(modules).writeDocumentation();
    }
}
