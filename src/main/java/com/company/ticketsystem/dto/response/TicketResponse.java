package com.company.ticketsystem.dto.response;

import com.company.ticketsystem.model.Ticket;
import com.company.ticketsystem.model.enums.TicketCategory;
import com.company.ticketsystem.model.enums.TicketPriority;
import com.company.ticketsystem.model.enums.TicketStatus;

import java.time.LocalDateTime;
import java.util.UUID;

public record TicketResponse(
        UUID id,
        String title,
        String description,
        TicketStatus status,
        TicketPriority priority,
        TicketCategory category,
        ClientResponse client,
        UserResponse assignee,
        UserResponse createdBy,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        LocalDateTime resolvedAt,
        long commentCount
) {
    public static TicketResponse from(Ticket ticket, long commentCount) {
        return new TicketResponse(
                ticket.getId(),
                ticket.getTitle(),
                ticket.getDescription(),
                ticket.getStatus(),
                ticket.getPriority(),
                ticket.getCategory(),
                ClientResponse.from(ticket.getClient()),
                UserResponse.from(ticket.getAssignee()),
                UserResponse.from(ticket.getCreatedBy()),
                ticket.getCreatedAt(),
                ticket.getUpdatedAt(),
                ticket.getResolvedAt(),
                commentCount
        );
    }

    public static TicketResponse from(Ticket ticket) {
        return from(ticket, 0L);
    }
}
