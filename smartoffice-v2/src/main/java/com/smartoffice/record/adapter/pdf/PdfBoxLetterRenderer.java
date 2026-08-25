package com.smartoffice.record.adapter.pdf;

import com.smartoffice.record.application.port.LetterPdfPort;
import com.smartoffice.record.domain.OfficialLetter;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDFont;
import org.apache.pdfbox.pdmodel.font.PDType0Font;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.apache.pdfbox.pdmodel.graphics.image.PDImageXObject;
import org.springframework.stereotype.Component;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;

/**
 * PDFBox letter renderer with proper Amharic support: Ethiopic runs use the
 * bundled Noto Sans Ethiopic font, Latin runs use Helvetica, and unknown
 * glyphs never crash the render (replaced, not thrown). The verification QR
 * is embedded in the footer.
 */
@Component
class PdfBoxLetterRenderer implements LetterPdfPort {

    private static final float MARGIN = 50;
    private static final float LEADING = 16;

    @Override
    public byte[] render(OfficialLetter letter, String departmentName, String qrPngDataUri) {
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

            PDPage page = new PDPage(PDRectangle.A4);
            document.addPage(page);
            float width = page.getMediaBox().getWidth();
            float contentWidth = width - 2 * MARGIN;

            try (PDPageContentStream cs = new PDPageContentStream(document, page)) {
                float y = page.getMediaBox().getHeight() - MARGIN;

                // Letterhead: department left, reference + Ethiopian date right.
                drawMixed(cs, fonts, departmentName == null ? "" : departmentName, MARGIN, y, 14, true);
                String reference = letter.referenceNumber() == null ? "—" : letter.referenceNumber();
                drawRightAligned(cs, fonts, "Ref: " + reference, width - MARGIN, y, 10);
                if (letter.dispatchedAtEthiopian() != null) {
                    drawRightAligned(cs, fonts, letter.dispatchedAtEthiopian(), width - MARGIN, y - 14, 10);
                }
                y -= 30;
                cs.moveTo(MARGIN, y);
                cs.lineTo(width - MARGIN, y);
                cs.stroke();
                y -= 30;

                // Subject.
                if (letter.subject() != null) {
                    for (String line : wrap(fonts, letter.subject(), 12, contentWidth)) {
                        drawMixed(cs, fonts, line, MARGIN, y, 12, true);
                        y -= LEADING;
                    }
                    y -= LEADING / 2;
                }

                // Body paragraphs.
                String body = letter.body() == null ? "" : letter.body();
                for (String paragraph : body.split("\r?\n")) {
                    if (paragraph.isBlank()) {
                        y -= LEADING;
                        continue;
                    }
                    for (String line : wrap(fonts, paragraph, 11, contentWidth)) {
                        if (y < MARGIN + 140) {
                            break; // single-page layout for now; pagination when templates land
                        }
                        drawMixed(cs, fonts, line, MARGIN, y, 11, false);
                        y -= LEADING;
                    }
                }

                // Footer: status left, QR right.
                drawMixed(cs, fonts, "STATUS: " + letter.status(), MARGIN, MARGIN + 30, 9, true);
                drawMixed(cs, fonts, "Scan the QR code to verify this letter's authenticity.",
                        MARGIN, MARGIN + 16, 9, false);
                if (qrPngDataUri != null && qrPngDataUri.startsWith("data:image/png;base64,")) {
                    byte[] png = Base64.getDecoder()
                            .decode(qrPngDataUri.substring("data:image/png;base64,".length()));
                    PDImageXObject qr = PDImageXObject.createFromByteArray(document, png, "verify-qr");
                    cs.drawImage(qr, width - MARGIN - 90, MARGIN, 90, 90);
                }
            }

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            document.save(out);
            return out.toByteArray();
        } catch (IOException e) {
            throw new IllegalStateException("Failed to render letter PDF for " + letter.id(), e);
        }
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

    /** Contiguous run of characters sharing one font. */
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
