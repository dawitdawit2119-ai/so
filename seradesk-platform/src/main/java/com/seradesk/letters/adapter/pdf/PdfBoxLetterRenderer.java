package com.seradesk.letters.adapter.pdf;

import com.seradesk.letters.application.port.LetterPdfPort;
import com.seradesk.letters.domain.OfficialLetter;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDFont;
import org.apache.pdfbox.pdmodel.font.PDType0Font;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.apache.pdfbox.pdmodel.graphics.image.PDImageXObject;
import org.apache.pdfbox.util.Matrix;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;

/**
 * PDFBox letter renderer with Amharic support (bundled Noto Sans Ethiopic),
 * layered rendering: the department's designed TEMPLATE first, then the letter
 * content, then the letter's CUSTOM OVERLAY (signatures/seals/stamps placed in
 * the canvas designer) — so the official server-rendered PDF matches what was
 * designed in the studio. Canvas coordinates are top-left A4 points, exactly
 * what the frontend editor stores.
 */
@Component
class PdfBoxLetterRenderer implements LetterPdfPort {

    private static final Logger log = LoggerFactory.getLogger(PdfBoxLetterRenderer.class);

    private static final float PAGE_W = 595;
    private static final float PAGE_H = 842;
    private static final float MARGIN = 50;
    private static final float LEADING = 16;

    @Override
    public byte[] render(OfficialLetter letter, String departmentName, String qrPngDataUri,
                         List<RenderElement> templateLayer, List<RenderElement> overlayLayer) {
        try (PDDocument document = new PDDocument()) {
            PDFont latin = new PDType1Font(Standard14Fonts.FontName.HELVETICA);
            PDFont latinBold = new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD);
            PDFont ethiopic;
            try (InputStream fontStream = getClass()
                    .getResourceAsStream("/fonts/NotoSansEthiopic-Regular.ttf")) {
                if (fontStream == null) {
                    throw new IllegalStateException("Bundled font /fonts/NotoSansEthiopic-Regular.ttf missing");
                }
                ethiopic = PDType0Font.load(document, fontStream);
            }
            Fonts fonts = new Fonts(latin, latinBold, ethiopic);
            boolean hasTemplate = templateLayer != null && !templateLayer.isEmpty();

            PDPage page = new PDPage(PDRectangle.A4);
            document.addPage(page);
            float contentWidth = PAGE_W - 2 * MARGIN;

            try (PDPageContentStream cs = new PDPageContentStream(document, page)) {
                // Layer 1: the designed template (letterhead, logos, seals).
                if (hasTemplate) {
                    drawLayer(document, cs, fonts, templateLayer);
                }

                float y = PAGE_H - MARGIN;
                if (!hasTemplate) {
                    // Default letterhead when no template is published.
                    drawMixed(cs, fonts, departmentName == null ? "" : departmentName, MARGIN, y, 14, true);
                    String reference = letter.referenceNumber() == null ? "—" : letter.referenceNumber();
                    drawRightAligned(cs, fonts, "Ref: " + reference, PAGE_W - MARGIN, y, 10);
                    if (letter.dispatchedAtEthiopian() != null) {
                        drawRightAligned(cs, fonts, letter.dispatchedAtEthiopian(), PAGE_W - MARGIN, y - 14, 10);
                    }
                    y -= 30;
                    cs.moveTo(MARGIN, y);
                    cs.lineTo(PAGE_W - MARGIN, y);
                    cs.stroke();
                    y -= 30;
                } else {
                    // The template owns the header zone; body starts below it.
                    y = PAGE_H - 170;
                }

                // Layer 2: the letter content.
                if (letter.subject() != null) {
                    for (String line : wrap(fonts, letter.subject(), 12, contentWidth)) {
                        drawMixed(cs, fonts, line, MARGIN, y, 12, true);
                        y -= LEADING;
                    }
                    y -= LEADING / 2;
                }
                String body = letter.body() == null ? "" : letter.body();
                for (String paragraph : body.split("\r?\n")) {
                    if (paragraph.isBlank()) {
                        y -= LEADING;
                        continue;
                    }
                    for (String line : wrap(fonts, paragraph, 11, contentWidth)) {
                        if (y < MARGIN + 140) {
                            break; // single-page layout for now
                        }
                        drawMixed(cs, fonts, line, MARGIN, y, 11, false);
                        y -= LEADING;
                    }
                }

                // Footer: status + QR.
                drawMixed(cs, fonts, "STATUS: " + letter.status(), MARGIN, MARGIN + 30, 9, true);
                drawMixed(cs, fonts, "Scan the QR code to verify this letter's authenticity.",
                        MARGIN, MARGIN + 16, 9, false);
                if (qrPngDataUri != null && qrPngDataUri.startsWith("data:image/png;base64,")) {
                    byte[] png = Base64.getDecoder()
                            .decode(qrPngDataUri.substring("data:image/png;base64,".length()));
                    PDImageXObject qr = PDImageXObject.createFromByteArray(document, png, "verify-qr");
                    cs.drawImage(qr, PAGE_W - MARGIN - 90, MARGIN, 90, 90);
                }

                // Layer 3: this letter's canvas overlay (signatures, stamps, seals).
                if (overlayLayer != null && !overlayLayer.isEmpty()) {
                    drawLayer(document, cs, fonts, overlayLayer);
                }
            }

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            document.save(out);
            return out.toByteArray();
        } catch (IOException e) {
            throw new IllegalStateException("Failed to render letter PDF for " + letter.id(), e);
        }
    }

    /** Draws designer elements, converting top-left canvas coordinates + clockwise rotation to PDF space. */
    private void drawLayer(PDDocument document, PDPageContentStream cs, Fonts fonts,
                           List<RenderElement> elements) throws IOException {
        for (RenderElement element : elements) {
            try {
                cs.saveGraphicsState();
                // Move origin to the element's top-left corner, then apply the
                // designer's clockwise rotation (PDF rotates counter-clockwise).
                cs.transform(Matrix.getTranslateInstance((float) element.x(),
                        PAGE_H - (float) element.y()));
                if (element.rotation() != 0) {
                    cs.transform(Matrix.getRotateInstance(Math.toRadians(-element.rotation()), 0, 0));
                }
                if ("image".equals(element.type()) && element.imageBytes() != null) {
                    PDImageXObject image = PDImageXObject.createFromByteArray(
                            document, element.imageBytes(), "layout-img");
                    cs.drawImage(image, 0, -(float) element.height(),
                            (float) element.width(), (float) element.height());
                } else if ("text".equals(element.type()) && element.text() != null) {
                    float size = element.fontSize() <= 0 ? 14 : (float) element.fontSize();
                    setColor(cs, element.fillHex());
                    float lineY = -size;
                    for (String line : wrap(fonts, element.text(), size,
                            element.width() <= 0 ? PAGE_W : (float) element.width())) {
                        drawMixed(cs, fonts, line, 0, lineY, size, element.bold());
                        lineY -= size * 1.25f;
                    }
                    cs.setNonStrokingColor(Color.BLACK);
                }
            } catch (Exception e) {
                log.warn("Skipping unrenderable layout element {} ({})", element.type(), e.getMessage());
            } finally {
                cs.restoreGraphicsState();
            }
        }
    }

    private static void setColor(PDPageContentStream cs, String hex) throws IOException {
        if (hex == null || !hex.matches("#[0-9a-fA-F]{6}")) {
            cs.setNonStrokingColor(Color.BLACK);
            return;
        }
        cs.setNonStrokingColor(new Color(
                Integer.parseInt(hex.substring(1, 3), 16),
                Integer.parseInt(hex.substring(3, 5), 16),
                Integer.parseInt(hex.substring(5, 7), 16)));
    }

    private record Fonts(PDFont latin, PDFont latinBold, PDFont ethiopic) {

        PDFont pick(int codePoint, boolean bold) {
            if (isEthiopic(codePoint)) {
                return ethiopic;
            }
            return bold ? latinBold : latin;
        }

        static boolean isEthiopic(int codePoint) {
            return (codePoint >= 0x1200 && codePoint <= 0x139F)
                    || (codePoint >= 0x2D80 && codePoint <= 0x2DDF)
                    || (codePoint >= 0xAB00 && codePoint <= 0xAB2F);
        }
    }

    private record Run(PDFont font, String text) {
    }

    private static List<Run> runs(Fonts fonts, String text, boolean bold) {
        List<Run> result = new ArrayList<>();
        StringBuilder current = new StringBuilder();
        PDFont currentFont = null;
        for (int i = 0; i < text.length(); ) {
            int cp = text.codePointAt(i);
            PDFont font = fonts.pick(cp, bold);
            String ch = safe(font, new String(Character.toChars(cp)));
            if (currentFont != null && font != currentFont) {
                result.add(new Run(currentFont, current.toString()));
                current.setLength(0);
            }
            currentFont = font;
            current.append(ch);
            i += Character.charCount(cp);
        }
        if (currentFont != null && !current.isEmpty()) {
            result.add(new Run(currentFont, current.toString()));
        }
        return result;
    }

    /** A glyph the font can't encode is replaced — a letter render must never crash on one character. */
    private static String safe(PDFont font, String ch) {
        try {
            font.encode(ch);
            return ch;
        } catch (IOException | IllegalArgumentException e) {
            return "?";
        }
    }

    private static float widthOf(Fonts fonts, String text, float size, boolean bold) throws IOException {
        float total = 0;
        for (Run run : runs(fonts, text, bold)) {
            total += run.font().getStringWidth(run.text()) / 1000f * size;
        }
        return total;
    }

    private static void drawMixed(PDPageContentStream cs, Fonts fonts, String text,
                                  float x, float y, float size, boolean bold) throws IOException {
        float cursor = x;
        for (Run run : runs(fonts, text, bold)) {
            cs.beginText();
            cs.setFont(run.font(), size);
            cs.newLineAtOffset(cursor, y);
            cs.showText(run.text());
            cs.endText();
            cursor += run.font().getStringWidth(run.text()) / 1000f * size;
        }
    }

    private static void drawRightAligned(PDPageContentStream cs, Fonts fonts, String text,
                                         float rightX, float y, float size) throws IOException {
        float w = widthOf(fonts, text, size, false);
        drawMixed(cs, fonts, text, rightX - w, y, size, false);
    }

    private static List<String> wrap(Fonts fonts, String text, float size, float maxWidth)
            throws IOException {
        List<String> lines = new ArrayList<>();
        StringBuilder line = new StringBuilder();
        for (String word : text.split("\\s+")) {
            String candidate = line.isEmpty() ? word : line + " " + word;
            if (widthOf(fonts, candidate, size, false) > maxWidth && !line.isEmpty()) {
                lines.add(line.toString());
                line = new StringBuilder(word);
            } else {
                line = new StringBuilder(candidate);
            }
        }
        if (!line.isEmpty()) {
            lines.add(line.toString());
        }
        return lines;
    }
}
