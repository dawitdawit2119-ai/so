package com.smartoffice.iam;

import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class RecordElementService {

    private final Map<String, Map<String, Object>> tenantElements = new ConcurrentHashMap<>();

    public void configureElements(String tenantId, String headerHtml, String footerHtml, String sealUrl) {
        Map<String, Object> config = Map.of(
                "tenantId", tenantId,
                "headerHtml", headerHtml != null ? headerHtml : "<header>Official Document</header>",
                "footerHtml", footerHtml != null ? footerHtml : "<footer>Page 1</footer>",
                "sealUrl", sealUrl != null ? sealUrl : "https://storage.smartoffice.com/seal.png"
        );
        tenantElements.put(tenantId, config);
    }

    public Map<String, Object> getElements(String tenantId) {
        return tenantElements.getOrDefault(tenantId, Map.of(
                "headerHtml", "<header>Default Header</header>",
                "footerHtml", "<footer>Default Footer</footer>"
        ));
    }
}
