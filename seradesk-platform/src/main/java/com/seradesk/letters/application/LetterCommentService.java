package com.seradesk.letters.application;

import com.seradesk.core.context.RequestContext;
import com.seradesk.core.context.RequestContextHolder;
import com.seradesk.core.error.NotFoundException;
import com.seradesk.core.outbox.TransactionalOutboxPublisher;
import com.seradesk.identity.ActorView;
import com.seradesk.letters.application.port.LetterCommentRepositoryPort;
import com.seradesk.letters.domain.LetterComment;
import com.seradesk.letters.domain.event.LetterEvents;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Collaborator comments: the discussion around a letter under review. Any
 * active actor who can see the letter can comment; authors edit their own.
 */
@Service
public class LetterCommentService {

    private final LetterCommentRepositoryPort comments;
    private final LetterService letterService;
    private final TransactionalOutboxPublisher outbox;

    public LetterCommentService(LetterCommentRepositoryPort comments, LetterService letterService,
                                TransactionalOutboxPublisher outbox) {
        this.comments = comments;
        this.letterService = letterService;
        this.outbox = outbox;
    }

    @Transactional
    public LetterComment add(String letterId, String text) {
        RequestContext context = RequestContextHolder.required();
        ActorView author = letterService.requireActor(context);
        letterService.get(letterId);

        LetterComment comment = comments.save(LetterComment.write(
                context.tenantId(), letterId, author.actorId(), author.positionId(), text));
        outbox.stage(LetterEvents.LetterCommented.NAME, "OfficialLetter", letterId,
                new LetterEvents.LetterCommented(letterId, comment.id(), author.positionId()));
        return comment;
    }

    @Transactional
    public LetterComment edit(String commentId, String text) {
        RequestContext context = RequestContextHolder.required();
        ActorView author = letterService.requireActor(context);
        LetterComment comment = comments.findById(context.tenantId(), commentId)
                .orElseThrow(() -> NotFoundException.of("letter_comment", commentId));
        comment.edit(author.actorId(), text);
        return comments.save(comment);
    }

    @Transactional(readOnly = true)
    public List<LetterComment> byLetter(String letterId) {
        RequestContext context = RequestContextHolder.required();
        letterService.requireActor(context);
        letterService.get(letterId);
        return comments.findByLetter(context.tenantId(), letterId);
    }
}
