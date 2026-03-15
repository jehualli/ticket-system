package com.company.ticketsystem.service;

import com.company.ticketsystem.dto.response.DashboardStatsResponse;
import com.company.ticketsystem.dto.response.TicketResponse;
import com.company.ticketsystem.model.enums.TicketPriority;
import com.company.ticketsystem.model.enums.TicketStatus;
import com.company.ticketsystem.repository.CommentRepository;
import com.company.ticketsystem.repository.TicketRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final TicketRepository ticketRepository;
    private final CommentRepository commentRepository;

    @Transactional(readOnly = true)
    public DashboardStatsResponse getStats() {
        long totalTickets = ticketRepository.count();
        long openTickets = ticketRepository.countByStatus(TicketStatus.OPEN);
        long inProgressTickets = ticketRepository.countByStatus(TicketStatus.IN_PROGRESS);
        long pendingTickets = ticketRepository.countByStatus(TicketStatus.PENDING);
        long resolvedTickets = ticketRepository.countByStatus(TicketStatus.RESOLVED);
        long closedTickets = ticketRepository.countByStatus(TicketStatus.CLOSED);

        long criticalTickets = ticketRepository.countByPriority(TicketPriority.CRITICAL);
        long highTickets = ticketRepository.countByPriority(TicketPriority.HIGH);
        long mediumTickets = ticketRepository.countByPriority(TicketPriority.MEDIUM);
        long lowTickets = ticketRepository.countByPriority(TicketPriority.LOW);

        Map<String, Long> ticketsByStatus = new LinkedHashMap<>();
        ticketsByStatus.put("OPEN", openTickets);
        ticketsByStatus.put("IN_PROGRESS", inProgressTickets);
        ticketsByStatus.put("PENDING", pendingTickets);
        ticketsByStatus.put("RESOLVED", resolvedTickets);
        ticketsByStatus.put("CLOSED", closedTickets);

        Map<String, Long> ticketsByPriority = new LinkedHashMap<>();
        ticketsByPriority.put("CRITICAL", criticalTickets);
        ticketsByPriority.put("HIGH", highTickets);
        ticketsByPriority.put("MEDIUM", mediumTickets);
        ticketsByPriority.put("LOW", lowTickets);

        List<TicketResponse> recentTickets = ticketRepository
                .findRecentTickets(PageRequest.of(0, 10))
                .stream()
                .map(ticket -> {
                    long commentCount = commentRepository.countByTicketId(ticket.getId());
                    return TicketResponse.from(ticket, commentCount);
                })
                .toList();

        return new DashboardStatsResponse(
                totalTickets,
                openTickets,
                inProgressTickets,
                resolvedTickets,
                closedTickets,
                criticalTickets,
                highTickets,
                ticketsByStatus,
                ticketsByPriority,
                recentTickets
        );
    }
}
