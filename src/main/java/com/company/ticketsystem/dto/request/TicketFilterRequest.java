package com.company.ticketsystem.dto.request;

import com.company.ticketsystem.model.enums.TicketCategory;
import com.company.ticketsystem.model.enums.TicketPriority;
import com.company.ticketsystem.model.enums.TicketStatus;

import java.util.UUID;

public record TicketFilterRequest(
        TicketStatus status,
        TicketPriority priority,
        TicketCategory category,
        UUID clientId,
        UUID assigneeId
) {
}
