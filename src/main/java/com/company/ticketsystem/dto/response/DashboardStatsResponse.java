package com.company.ticketsystem.dto.response;

import java.util.List;
import java.util.Map;

public record DashboardStatsResponse(
        long totalTickets,
        long openTickets,
        long inProgressTickets,
        long resolvedTickets,
        long closedTickets,
        long criticalTickets,
        long highTickets,
        Map<String, Long> ticketsByStatus,
        Map<String, Long> ticketsByPriority,
        List<TicketResponse> recentTickets
) {
}
