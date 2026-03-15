package com.company.ticketsystem.dto.request;

import com.company.ticketsystem.model.enums.TicketCategory;
import com.company.ticketsystem.model.enums.TicketPriority;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record CreateTicketRequest(
        @NotBlank(message = "Title is required")
        @Size(max = 255, message = "Title must not exceed 255 characters")
        String title,

        @NotBlank(message = "Description is required")
        String description,

        @NotNull(message = "Priority is required")
        TicketPriority priority,

        @NotNull(message = "Category is required")
        TicketCategory category,

        UUID clientId
) {
}
