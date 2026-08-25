package com.seradesk.letters.adapter.web;

import com.seradesk.letters.application.LetterCommentService;
import com.seradesk.letters.domain.LetterComment;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v2")
public class LetterCommentController {

    private final LetterCommentService commentService;

    public LetterCommentController(LetterCommentService commentService) {
        this.commentService = commentService;
    }

    public record WriteCommentRequest(@NotBlank String comment) {
    }

    public record CommentResponse(String id, String letterId, String authorActorId,
                                  String authorPositionId, String comment, String createdAt,
                                  String createdAtEthiopian, String updatedAt) {
        static CommentResponse from(LetterComment comment) {
            return new CommentResponse(comment.id(), comment.letterId(), comment.authorActorId(),
                    comment.authorPositionId(), comment.comment(), comment.createdAt().toString(),
                    comment.createdAtEthiopian(), comment.updatedAt().toString());
        }
    }

    @PostMapping("/letters/{letterId}/comments")
    @ResponseStatus(HttpStatus.CREATED)
    public CommentResponse add(@PathVariable String letterId,
                               @Valid @RequestBody WriteCommentRequest request) {
        return CommentResponse.from(commentService.add(letterId, request.comment()));
    }

    @GetMapping("/letters/{letterId}/comments")
    public List<CommentResponse> list(@PathVariable String letterId) {
        return commentService.byLetter(letterId).stream().map(CommentResponse::from).toList();
    }

    @PutMapping("/letter-comments/{id}")
    public CommentResponse edit(@PathVariable String id,
                                @Valid @RequestBody WriteCommentRequest request) {
        return CommentResponse.from(commentService.edit(id, request.comment()));
    }
}
