package com.smartoffice.record.domain;

/** Formats letter reference numbers: {@code PREFIX/0007/2018} (Ethiopian year). */
public final class ReferenceNumbers {

    private ReferenceNumbers() {
    }

    public static String format(String prefix, int count, int ethiopianYear) {
        return prefix + "/" + String.format("%04d", count) + "/" + ethiopianYear;
    }
}
