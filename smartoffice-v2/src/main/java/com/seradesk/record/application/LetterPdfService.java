package com.seradesk.record.application;

import com.seradesk.iam.IamHierarchyApi;
import com.seradesk.kernel.qrcode.QrCodeService;
import com.seradesk.record.application.port.LetterPdfPort;
import com.seradesk.record.domain.OfficialLetter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Renders a letter to PDF with its department letterhead and verification QR. */
@Service
public class LetterPdfService {

    private final LetterService letterService;
    private final LetterPdfPort pdfRenderer;
    private final QrCodeService qrCodeService;
    private final IamHierarchyApi iam;
    private final String publicBaseUrl;

    public LetterPdfService(LetterService letterService, LetterPdfPort pdfRenderer,
                            QrCodeService qrCodeService, IamHierarchyApi iam,
                            @Value("${seradesk.public-base-url:http://localhost:8080}")
                            String publicBaseUrl) {
        this.letterService = letterService;
        this.pdfRenderer = pdfRenderer;
        this.qrCodeService = qrCodeService;
        this.iam = iam;
        this.publicBaseUrl = publicBaseUrl;
    }

    @Transactional(readOnly = true)
    public byte[] render(String letterId) {
        OfficialLetter letter = letterService.get(letterId);
        String departmentName = iam.findDepartment(letter.departmentId())
                .map(d -> d.name())
                .orElse("");
        String verifyUrl = publicBaseUrl + "/api/v2/letters/verify/" + letter.id();
        return pdfRenderer.render(letter, departmentName, qrCodeService.toPngDataUri(verifyUrl));
    }
}
