package com.smartoffice.record.application.port;

import com.smartoffice.record.domain.OfficialLetter;

public interface LetterPdfPort {

    /**
     * Render the letter as a PDF document.
     *
     * @param letter         the letter aggregate
     * @param departmentName letterhead department name
     * @param qrPngDataUri   verification QR as a PNG data URI, embedded in the footer
     */
    byte[] render(OfficialLetter letter, String departmentName, String qrPngDataUri);
}
