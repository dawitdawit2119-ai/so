package com.seradesk.letters.application;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.seradesk.core.qrcode.QrCodeService;
import com.seradesk.core.storage.StorageProviderPort;
import com.seradesk.identity.OrgDirectoryApi;
import com.seradesk.letters.application.port.LetterPdfPort;
import com.seradesk.letters.application.port.TemplateAssetRepositoryPort;
import com.seradesk.letters.domain.OfficialLetter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

/**
 * Assembles the official PDF: the department's published template layer, the
 * letter content, and the letter's own canvas overlay (signatures, seals,
 * stamps) — so the server-rendered document matches the studio design.
 * Template text supports placeholders: {{referenceNumber}}, {{subject}},
 * {{ethiopianDate}}, {{status}}, {{departmentName}}.
 */
@Service
public class LetterPdfService {

    private static final Logger log = LoggerFactory.getLogger(LetterPdfService.class);

    private final LetterService letterService;
    private final TemplateService templateService;
    private final TemplateAssetRepositoryPort templateAssets;
    private final StorageProviderPort storage;
    private final LetterPdfPort pdfRenderer;
    private final QrCodeService qrCodeService;
    private final OrgDirectoryApi identity;
    private final ObjectMapper objectMapper;
    private final String publicBaseUrl;

    public LetterPdfService(LetterService letterService, TemplateService templateService,
                            TemplateAssetRepositoryPort templateAssets, StorageProviderPort storage,
                            LetterPdfPort pdfRenderer, QrCodeService qrCodeService,
                            OrgDirectoryApi identity, ObjectMapper objectMapper,
                            @Value("${seradesk.public-base-url:http://localhost:8080}")
                            String publicBaseUrl) {
        this.letterService = letterService;
        this.templateService = templateService;
        this.templateAssets = templateAssets;
        this.storage = storage;
        this.pdfRenderer = pdfRenderer;
        this.qrCodeService = qrCodeService;
        this.identity = identity;
        this.objectMapper = objectMapper;
        this.publicBaseUrl = publicBaseUrl;
    }

    @Transactional(readOnly = true)
    public byte[] render(String letterId) {
        OfficialLetter letter = letterService.get(letterId);
        String departmentName = identity.findDepartment(letter.departmentId())
                .map(d -> d.name())
                .orElse("");

        List<LetterPdfPort.RenderElement> templateLayer = templateService
                .effectiveForDepartment(letter.departmentId())
                .map(template -> parseElements(readTree(template.layoutJson()).path("elements"),
                        letter, departmentName))
                .orElse(List.of());

        List<LetterPdfPort.RenderElement> overlayLayer = List.of();
        Object overlay = letter.attributes().get("canvasOverlay");
        if (overlay != null) {
            overlayLayer = parseElements(objectMapper.valueToTree(overlay), letter, departmentName);
        }

        String verifyUrl = publicBaseUrl + "/api/v2/letters/verify/" + letter.id();
        return pdfRenderer.render(letter, departmentName, qrCodeService.toPngDataUri(verifyUrl),
                templateLayer, overlayLayer);
    }

    private JsonNode readTree(String json) {
        try {
            return objectMapper.readTree(json == null ? "{}" : json);
        } catch (Exception e) {
            return objectMapper.createObjectNode();
        }
    }

    private List<LetterPdfPort.RenderElement> parseElements(JsonNode elements, OfficialLetter letter,
                                                            String departmentName) {
        List<LetterPdfPort.RenderElement> result = new ArrayList<>();
        if (elements == null || !elements.isArray()) {
            return result;
        }
        for (JsonNode node : elements) {
            String type = node.path("type").asText("");
            byte[] imageBytes = null;
            if ("image".equals(type)) {
                String assetId = node.path("assetId").asText(null);
                if (assetId != null) {
                    imageBytes = templateAssets.findById(letter.tenantId(), assetId)
                            .map(asset -> {
                                try {
                                    return storage.getObjectBytes(asset.storageKey());
                                } catch (Exception e) {
                                    log.warn("Asset {} unreadable for PDF render: {}", assetId, e.getMessage());
                                    return null;
                                }
                            })
                            .orElse(null);
                }
                if (imageBytes == null) {
                    continue; // an image we can't load must not break the render
                }
            }
            result.add(new LetterPdfPort.RenderElement(
                    type,
                    node.path("x").asDouble(0),
                    node.path("y").asDouble(0),
                    node.path("width").asDouble(100),
                    node.path("height").asDouble(24),
                    node.path("rotation").asDouble(0),
                    substitute(node.path("text").asText(null), letter, departmentName),
                    node.path("fontSize").asDouble(14),
                    node.path("fill").asText(null),
                    node.path("fontStyle").asText("").contains("bold"),
                    imageBytes));
        }
        return result;
    }

    private static String substitute(String text, OfficialLetter letter, String departmentName) {
        if (text == null) {
            return null;
        }
        return text
                .replace("{{referenceNumber}}", letter.referenceNumber() == null ? "—" : letter.referenceNumber())
                .replace("{{subject}}", letter.subject() == null ? "" : letter.subject())
                .replace("{{ethiopianDate}}",
                        letter.dispatchedAtEthiopian() == null ? "" : letter.dispatchedAtEthiopian())
                .replace("{{status}}", letter.status())
                .replace("{{departmentName}}", departmentName);
    }
}
