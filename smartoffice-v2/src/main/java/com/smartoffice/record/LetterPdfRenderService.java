package com.smartoffice.record;

import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.UUID;

@Service
public class LetterPdfRenderService {

    private final EthiopianDateConverter ethiopianDateConverter;

    public LetterPdfRenderService(EthiopianDateConverter ethiopianDateConverter) {
        this.ethiopianDateConverter = ethiopianDateConverter;
    }

    public Map<String, Object> renderLetterPdf(
            String referenceNumber,
            String senderName,
            String recipientName,
            String subject,
            String bodyHtml,
            String language,
            String headerHtml,
            String footerHtml,
            String qrCodeDataUri,
            String sealUrl) {

        boolean isAmharic = "AMHARIC".equalsIgnoreCase(language);
        String labelTo = isAmharic ? "ለ:" : "To:";
        String labelFrom = isAmharic ? "ከ:" : "From:";
        String labelSubject = isAmharic ? "ጉዳዩ:" : "Subject:";
        String labelDate = isAmharic ? "ቀን:" : "Date:";
        String labelRef = isAmharic ? "ቁጥር:" : "Ref No:";

        String amharicDate = ethiopianDateConverter.toAmharicDate(java.time.LocalDate.now());

        String headerText = headerHtml != null ? headerHtml : "OFFICIAL LETTERHEAD";
        String sealText = sealUrl != null ? sealUrl : "";
        String qrText = qrCodeDataUri != null ? qrCodeDataUri : "";
        String footerText = footerHtml != null ? footerHtml : "PAGE 1 OF 1";

        String renderedHtml = "<!DOCTYPE html><html><head><style>body { font-family: sans-serif; margin: 40px; }</style></head><body>" +
                "<div class='header'>" + headerText + "</div>" +
                "<div class='meta'>" +
                "<p><strong>" + labelTo + "</strong> " + recipientName + "</p>" +
                "<p><strong>" + labelFrom + "</strong> " + senderName + "</p>" +
                "<p><strong>" + labelRef + "</strong> " + referenceNumber + "</p>" +
                "<p><strong>" + labelDate + "</strong> " + amharicDate + " (" + java.time.LocalDate.now() + ")</p>" +
                "<p><strong>" + labelSubject + "</strong> " + subject + "</p>" +
                "</div><hr/><div class='content'>" + bodyHtml + "</div>" +
                "<div class='seal'><img src='" + sealText + "' width='100'/></div>" +
                "<div class='qrcode'><img src='" + qrText + "' width='80'/></div>" +
                "<div class='footer'>" + footerText + "</div></body></html>";

        String pdfJobId = "PDF-RENDER-" + UUID.randomUUID().toString().substring(0, 8);

        return Map.of(
                "pdfJobId", pdfJobId,
                "referenceNumber", referenceNumber,
                "renderedHtmlPayload", renderedHtml,
                "status", "RENDERED"
        );
    }
}
