package com.smartoffice.record.domain;

import com.smartoffice.kernel.error.ConflictException;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

class OfficialLetterTest {

    private OfficialLetter draft() {
        return OfficialLetter.draft("tenant-1", "dept-1", "actor-1", "pos-1",
                "INTERNAL", "Subject", "Body", Map.of());
    }

    @Test
    void happyPathDraftToDispatched() {
        OfficialLetter letter = draft();
        assertEquals(OfficialLetter.STATUS_DRAFT, letter.status());

        letter.submit();
        assertEquals(OfficialLetter.STATUS_SUBMITTED, letter.status());
        assertNotNull(letter.submittedAtEthiopian());

        letter.approve();
        assertEquals(OfficialLetter.STATUS_APPROVED, letter.status());

        letter.dispatch("HR/0001/2018");
        assertEquals(OfficialLetter.STATUS_DISPATCHED, letter.status());
        assertEquals("HR/0001/2018", letter.referenceNumber());
        assertNotNull(letter.dispatchedAtEthiopian());
    }

    @Test
    void cannotDispatchUnapprovedLetter() {
        OfficialLetter letter = draft();
        letter.submit();
        ConflictException ex = assertThrows(ConflictException.class,
                () -> letter.dispatch("HR/0001/2018"));
        assertEquals("can_not_dispatch_unapproved_letter", ex.code());
    }

    @Test
    void cannotDispatchTwice() {
        OfficialLetter letter = draft();
        letter.submit();
        letter.approve();
        letter.dispatch("HR/0001/2018");
        ConflictException ex = assertThrows(ConflictException.class,
                () -> letter.dispatch("HR/0002/2018"));
        assertEquals("letter_already_dispatched", ex.code());
    }

    @Test
    void returnedLetterCanBeEditedAndResubmitted() {
        OfficialLetter letter = draft();
        letter.submit();
        letter.returnForAdjustment();
        assertEquals(OfficialLetter.STATUS_RETURNED_FOR_ADJUSTMENT, letter.status());

        letter.updateContent("New subject", "New body");
        letter.submit();
        assertEquals(OfficialLetter.STATUS_SUBMITTED, letter.status());
    }

    @Test
    void lockedLetterRejectsEdits() {
        OfficialLetter letter = draft();
        letter.lock();
        ConflictException ex = assertThrows(ConflictException.class,
                () -> letter.updateContent("x", "y"));
        assertEquals("letter_locked", ex.code());
    }

    @Test
    void submittedLetterIsNotEditable() {
        OfficialLetter letter = draft();
        letter.submit();
        ConflictException ex = assertThrows(ConflictException.class,
                () -> letter.updateContent("x", "y"));
        assertEquals("letter_not_editable", ex.code());
    }
}
