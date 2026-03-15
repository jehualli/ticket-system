package com.company.ticketsystem.dto.response;

import com.company.ticketsystem.model.Comment;

import java.time.LocalDateTime;
import java.util.UUID;

public record CommentResponse(
        UUID id,
        String content,
        boolean internal,
        UserResponse author,
        LocalDateTime createdAt
) {
    public static CommentResponse from(Comment comment) {
        return new CommentResponse(
                comment.getId(),
                comment.getContent(),
                comment.isInternal(),
                UserResponse.from(comment.getAuthor()),
                comment.getCreatedAt()
        );
    }
}
