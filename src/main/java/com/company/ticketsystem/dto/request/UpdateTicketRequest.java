package com.company.ticketsystem.dto.request;

import com.company.ticketsystem.model.enums.TicketCategory;
import com.company.ticketsystem.model.enums.TicketPriority;
import com.company.ticketsystem.model.enums.TicketStatus;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record UpdateTicketRequest(
        @Size(max = 255, message = "Title must not exceed 255 characters")
        String title,

        String description,

        TicketPriority priority,

        TicketCategory category,

        TicketStatus status,

        UUID assigneeId
) {
}
