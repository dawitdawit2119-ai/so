package com.seradesk.letters.application.port;

import com.seradesk.letters.domain.OfficialLetter;

import java.util.List;

public interface LetterPdfPort {

    /**
     * A positioned canvas element in A4-point coordinates (top-left origin,
     * matching the frontend designer). Exactly one of {@code text} /
     * {@code imagePng} is set.
     */
    record RenderElement(
            String type,
            double x,
            double y,
            double width,
            double height,
            double rotation,
            String text,
            double fontSize,
            String fillHex,
            boolean bold,
            byte[] imageBytes
    ) {
    }

    /**
     * Render the letter as a PDF document.
     *
     * @param letter         the letter aggregate
     * @param departmentName letterhead department name (used when no template supplies one)
     * @param qrPngDataUri   verification QR as a PNG data URI, embedded in the footer
     * @param templateLayer  the department's published template elements (drawn first)
     * @param overlayLayer   this letter's customization elements (drawn on top)
     */
    byte[] render(OfficialLetter letter, String departmentName, String qrPngDataUri,
                  List<RenderElement> templateLayer, List<RenderElement> overlayLayer);
}
