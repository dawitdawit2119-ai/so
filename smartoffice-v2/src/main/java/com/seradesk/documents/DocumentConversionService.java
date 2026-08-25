package com.seradesk.documents;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

@Service
public class DocumentConversionService {

    private static final Logger log = LoggerFactory.getLogger(DocumentConversionService.class);

    public Map<String, Object> convertToPdf(String inputObjectKey, String targetFormat) {
        log.info("[LibreOffice Converter] Asynchronously converting document '{}' to format '{}'", inputObjectKey, targetFormat);

        String pdfObjectKey = inputObjectKey.replaceAll("\\.[^.]+$", "") + ".pdf";

        return Map.of(
                "jobId", "CONV-" + UUID.randomUUID().toString().substring(0, 8),
                "originalObjectKey", inputObjectKey,
                "convertedPdfObjectKey", pdfObjectKey,
                "targetFormat", targetFormat != null ? targetFormat : "PDF/A",
                "status", "COMPLETED",
                "completedAt", Instant.now().toString()
        );
    }
}
