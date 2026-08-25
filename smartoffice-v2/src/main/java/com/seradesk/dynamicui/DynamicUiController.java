package com.seradesk.dynamicui;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v2/dynamic-ui")
public class DynamicUiController {

    @GetMapping("/screens/{screenId}")
    public ResponseEntity<?> getDynamicScreenLayout(
            @PathVariable String screenId,
            @RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId) {

        // Return Server-Driven UI (SDUI) component tree JSON
        Map<String, Object> sduiLayout = Map.of(
                "screenId", screenId,
                "tenantId", tenantId,
                "title", "Dynamic " + screenId.toUpperCase() + " Form",
                "components", List.of(
                        Map.of(
                                "type", "HeaderWidget",
                                "title", "Record Submission Form",
                                "subtitle", "Fill in tenant-specific details"
                        ),
                        Map.of(
                                "type", "TextInputWidget",
                                "name", "title",
                                "label", "Record Title",
                                "required", true,
                                "placeholder", "Enter title..."
                        ),
                        Map.of(
                                "type", "SelectWidget",
                                "name", "urgencyLevel",
                                "label", "Urgency Level",
                                "options", List.of("NORMAL", "HIGH", "CRITICAL")
                        ),
                        Map.of(
                                "type", "SubmitButtonWidget",
                                "label", "Submit Record",
                                "actionUrl", "/api/v2/records"
                        )
                )
        );

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Server-Driven UI layout payload fetched successfully without frontend build deployment!",
                "layout", sduiLayout
        ));
    }
}
