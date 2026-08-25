package com.smartoffice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class SmartOfficeApplication {

    public static void main(String[] args) {
        SpringApplication.run(SmartOfficeApplication.class, args);
        System.out.println("=======================================================");
        System.out.println("🚀 SmartOffice Hyper-Dynamic Platform Kernel v2.0 Started!");
        System.out.println("⚡ Java 21 Virtual Threads & Spring Modulith Ready!");
        System.out.println("=======================================================");
    }
}
