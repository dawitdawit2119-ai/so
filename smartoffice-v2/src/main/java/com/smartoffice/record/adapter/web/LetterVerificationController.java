package com.smartoffice.record.adapter.web;

import com.smartoffice.kernel.qrcode.QrCodeService;
import com.smartoffice.record.application.port.OfficialLetterRepositoryPort;
import com.smartoffice.record.domain.OfficialLetter;
import com.smartoffice.kernel.error.NotFoundException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * PUBLIC letter authenticity check — the URL a printed letter's QR code points
 * at. Exposes only what an external verifier needs (reference number, status,
 * dispatch date); never the letter's content.
 */
@RestController
@RequestMapping("/api/v2/letters/verify")
public class LetterVerificationController {

    private final OfficialLetterRepositoryPort letters;
    private final QrCodeService qrCodeService;
    private final String publicBaseUrl;

    public LetterVerificationController(OfficialLetterRepositoryPort letters, QrCodeService qrCodeService,
                                        @Value("${smartoffice.public-base-url:http://localhost:8080}")
                                        String publicBaseUrl) {
        this.letters = letters;
        this.qrCodeService = qrCodeService;
        this.publicBaseUrl = publicBaseUrl;
    }

    public record VerificationResponse(String letterId, String referenceNumber, String status,
                                       String dispatchedAtEthiopian, boolean authentic, String qrPngDataUri) {
    }

    @GetMapping("/{letterId}")
    public VerificationResponse verify(@PathVariable String letterId,
                                       @RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default")
                                       String tenantId) {
        OfficialLetter letter = letters.findById(tenantId, letterId)
                .orElseThrow(() -> NotFoundException.of("letter", letterId));
        String verifyUrl = publicBaseUrl + "/api/v2/letters/verify/" + letter.id();
        boolean authentic = OfficialLetter.STATUS_DISPATCHED.equals(letter.status());
        return new VerificationResponse(letter.id(), letter.referenceNumber(), letter.status(),
                letter.dispatchedAtEthiopian(), authentic, qrCodeService.toPngDataUri(verifyUrl));
    }
}
