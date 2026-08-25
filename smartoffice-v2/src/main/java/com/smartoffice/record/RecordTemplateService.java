package com.smartoffice.record;

import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class RecordTemplateService {

    private final Map<String, Map<String, Object>> templates = new ConcurrentHashMap<>();

    public void registerTemplate(String templateId, String tenantId, String templateName, String rawContent, Map<String, Object> settings) {
        Map<String, Object> template = Map.of(
                "templateId", templateId,
                "tenantId", tenantId,
                "templateName", templateName,
                "rawContent", rawContent,
                "settings", settings != null ? settings : Map.of(),
                "version", 1
        );
        templates.put(tenantId + ":" + templateId, template);
    }

    public String interpolateTemplate(String templateId, String tenantId, Map<String, String> placeholders) {
        Map<String, Object> template = templates.get(tenantId + ":" + templateId);
        if (template == null) {
            return "Standard Record Content: " + placeholders.toString();
        }

        String content = (String) template.get("rawContent");
        for (Map.Entry<String, String> entry : placeholders.entrySet()) {
            content = content.replace("{{" + entry.getKey() + "}}", entry.getValue());
        }

        return content;
    }
}
