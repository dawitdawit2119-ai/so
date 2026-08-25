package com.smartoffice.analytics;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v2/analytics")
public class AnalyticsController {

    @GetMapping("/dashboards/{dashboardId}/embed-url")
    public ResponseEntity<?> getMetabaseEmbedUrl(
            @PathVariable String dashboardId,
            @RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId) {

        String embedUrl = "https://analytics.smartoffice.com/embed/dashboard/" + dashboardId + "?tenantId=" + tenantId + "#bordered=true";

        return ResponseEntity.ok(Map.of(
                "success", true,
                "dashboardId", dashboardId,
                "tenantId", tenantId,
                "embedUrl", embedUrl,
                "parameters", Map.of("tenant_id", tenantId, "refresh_interval", "300s")
        ));
    }
}
