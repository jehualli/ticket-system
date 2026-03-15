package com.company.ticketsystem.dto.request;

import jakarta.validation.constraints.NotBlank;

public record CreateCommentRequest(
        @NotBlank(message = "Comment content is required")
        String content,

        boolean internal
) {
    public CreateCommentRequest {
        // internal defaults to false when not provided
    }
}
