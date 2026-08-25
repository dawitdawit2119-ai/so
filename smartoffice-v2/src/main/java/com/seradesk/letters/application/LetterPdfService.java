package com.seradesk.letters.application;

import com.seradesk.identity.OrgDirectoryApi;
import com.seradesk.core.qrcode.QrCodeService;
import com.seradesk.letters.application.port.LetterPdfPort;
import com.seradesk.letters.domain.OfficialLetter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Renders a letter to PDF with its department letterhead and verification QR. */
@Service
public class LetterPdfService {

    private final LetterService letterService;
    private final LetterPdfPort pdfRenderer;
    private final QrCodeService qrCodeService;
    private final OrgDirectoryApi people;
    private final String publicBaseUrl;

    public LetterPdfService(LetterService letterService, LetterPdfPort pdfRenderer,
                            QrCodeService qrCodeService, OrgDirectoryApi people,
                            @Value("${seradesk.public-base-url:http://localhost:8080}")
                            String publicBaseUrl) {
        this.letterService = letterService;
        this.pdfRenderer = pdfRenderer;
        this.qrCodeService = qrCodeService;
        this.people = people;
        this.publicBaseUrl = publicBaseUrl;
    }

    @Transactional(readOnly = true)
    public byte[] render(String letterId) {
        OfficialLetter letter = letterService.get(letterId);
        String departmentName = people.findDepartment(letter.departmentId())
                .map(d -> d.name())
                .orElse("");
        String verifyUrl = publicBaseUrl + "/api/v2/letters/verify/" + letter.id();
        return pdfRenderer.render(letter, departmentName, qrCodeService.toPngDataUri(verifyUrl));
    }
}
