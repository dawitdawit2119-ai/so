package com.smartoffice.kernel.qrcode;

import org.springframework.stereotype.Service;

import java.util.Base64;
import java.util.Map;

@Service
public class QrCodeService {

    public Map<String, Object> generateVerificationQrCode(String recordId, String referenceNumber, String tenantId) {
        String verificationUrl = "https://smartoffice.com/verify/record?id=" + recordId + "&ref=" + referenceNumber + "&tenant=" + tenantId;
        
        // Return verification payload & simulated QR code SVG/PNG Data URI
        String simulatedQrBase64 = "data:image/svg+xml;base64," + Base64.getEncoder().encodeToString(
                ("<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100'><rect width='100' height='100' fill='#000'/><text x='10' y='50' fill='#fff'>QR:" + referenceNumber + "</text></svg>").getBytes()
        );

        return Map.of(
                "recordId", recordId,
                "referenceNumber", referenceNumber,
                "verificationUrl", verificationUrl,
                "qrCodeDataUri", simulatedQrBase64
        );
    }
}
