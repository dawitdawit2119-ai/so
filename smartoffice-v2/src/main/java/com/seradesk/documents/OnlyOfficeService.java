package com.seradesk.documents;

import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.UUID;

@Service
public class OnlyOfficeService {

    public Map<String, Object> createCoEditingSession(String documentId, String documentName, String fileType, String userId) {
        String sessionKey = "OO-" + UUID.randomUUID().toString().substring(0, 8);
        String documentUrl = "http://localhost:8080/api/v2/documents/documents/" + documentId + "/download";
        String callbackUrl = "http://localhost:8080/api/v2/documents/onlyoffice/callback";

        Map<String, Object> config = Map.of(
                "document", Map.of(
                        "fileType", fileType != null ? fileType : "docx",
                        "key", sessionKey,
                        "title", documentName,
                        "url", documentUrl
                ),
                "editorConfig", Map.of(
                        "callbackUrl", callbackUrl,
                        "user", Map.of("id", userId, "name", "User-" + userId),
                        "mode", "edit"
                ),
                "documentServerUrl", "http://localhost:8000" // OnlyOffice Document Server URL
        );

        return config;
    }
}
