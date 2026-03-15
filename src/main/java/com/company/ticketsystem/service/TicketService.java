package com.company.ticketsystem.service;

import com.company.ticketsystem.dto.request.AssignTicketRequest;
import com.company.ticketsystem.dto.request.CreateTicketRequest;
import com.company.ticketsystem.dto.request.TicketFilterRequest;
import com.company.ticketsystem.dto.request.UpdateTicketRequest;
import com.company.ticketsystem.dto.response.TicketResponse;
import com.company.ticketsystem.exception.BadRequestException;
import com.company.ticketsystem.exception.ResourceNotFoundException;
import com.company.ticketsystem.exception.UnauthorizedException;
import com.company.ticketsystem.model.Client;
import com.company.ticketsystem.model.Ticket;
import com.company.ticketsystem.model.User;
import com.company.ticketsystem.model.enums.TicketStatus;
import com.company.ticketsystem.model.enums.UserRole;
import com.company.ticketsystem.repository.ClientRepository;
import com.company.ticketsystem.repository.CommentRepository;
import com.company.ticketsystem.repository.TicketRepository;
import com.company.ticketsystem.repository.TicketSpecification;
import com.company.ticketsystem.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class TicketService {

    private final TicketRepository ticketRepository;
    private final ClientRepository clientRepository;
    private final UserRepository userRepository;
    private final CommentRepository commentRepository;

    @Transactional
    public TicketResponse createTicket(CreateTicketRequest request, User currentUser) {
        Client client;

        if (currentUser.getRole() == UserRole.CLIENT) {
            client = clientRepository.findByUserId(currentUser.getId())
                    .orElseThrow(() -> new BadRequestException("No client profile found for this user"));
        } else {
            if (request.clientId() == null) {
                throw new BadRequestException("clientId is required when creating a ticket as ADMIN or AGENT");
            }
            client = clientRepository.findById(request.clientId())
                    .orElseThrow(() -> new ResourceNotFoundException("Client", "id", request.clientId()));
        }

        Ticket ticket = Ticket.builder()
                .title(request.title())
                .description(request.description())
                .priority(request.priority())
                .category(request.category())
                .status(TicketStatus.OPEN)
                .client(client)
                .createdBy(currentUser)
                .build();

        Ticket saved = ticketRepository.save(ticket);
        long commentCount = commentRepository.countByTicketId(saved.getId());
        return TicketResponse.from(saved, commentCount);
    }

    @Transactional(readOnly = true)
    public Page<TicketResponse> getTickets(TicketFilterRequest filter, Pageable pageable, User currentUser) {
        Page<Ticket> tickets;

        if (currentUser.getRole() == UserRole.CLIENT) {
            Client client = clientRepository.findByUserId(currentUser.getId())
                    .orElseThrow(() -> new BadRequestException("No client profile found for this user"));
            Specification<Ticket> spec = TicketSpecification.withFiltersAndClientId(filter, client.getId());
            tickets = ticketRepository.findAll(spec, pageable);
        } else if (currentUser.getRole() == UserRole.DEVELOPER) {
            Specification<Ticket> spec = TicketSpecification.withFiltersAndAssigneeId(filter, currentUser.getId());
            tickets = ticketRepository.findAll(spec, pageable);
        } else {
            Specification<Ticket> spec = TicketSpecification.withFilters(filter);
            tickets = ticketRepository.findAll(spec, pageable);
        }

        return tickets.map(ticket -> {
            long commentCount = commentRepository.countByTicketId(ticket.getId());
            return TicketResponse.from(ticket, commentCount);
        });
    }

    @Transactional(readOnly = true)
    public TicketResponse getTicketById(UUID id, User currentUser) {
        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket", "id", id));

        if (currentUser.getRole() == UserRole.CLIENT) {
            Client client = clientRepository.findByUserId(currentUser.getId())
                    .orElseThrow(() -> new BadRequestException("No client profile found for this user"));
            if (ticket.getClient() == null || !ticket.getClient().getId().equals(client.getId())) {
                throw new UnauthorizedException("You are not allowed to view this ticket");
            }
        } else if (currentUser.getRole() == UserRole.DEVELOPER) {
            if (ticket.getAssignee() == null || !ticket.getAssignee().getId().equals(currentUser.getId())) {
                throw new UnauthorizedException("Developers can only view their assigned tickets");
            }
        }

        long commentCount = commentRepository.countByTicketId(ticket.getId());
        return TicketResponse.from(ticket, commentCount);
    }

    @Transactional
    public TicketResponse updateTicket(UUID id, UpdateTicketRequest request, User currentUser) {
        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket", "id", id));

        if (currentUser.getRole() == UserRole.CLIENT) {
            Client client = clientRepository.findByUserId(currentUser.getId())
                    .orElseThrow(() -> new BadRequestException("No client profile found for this user"));
            if (ticket.getClient() == null || !ticket.getClient().getId().equals(client.getId())) {
                throw new UnauthorizedException("You are not allowed to update this ticket");
            }
            // Clients can only update title and description
            if (request.title() != null) ticket.setTitle(request.title());
            if (request.description() != null) ticket.setDescription(request.description());
        } else if (currentUser.getRole() == UserRole.DEVELOPER) {
            if (ticket.getAssignee() == null || !ticket.getAssignee().getId().equals(currentUser.getId())) {
                throw new UnauthorizedException("Developers can only update their assigned tickets");
            }
            // Developers can update status
            if (request.status() != null) ticket.setStatus(request.status());
            if (request.title() != null) ticket.setTitle(request.title());
            if (request.description() != null) ticket.setDescription(request.description());
        } else {
            // ADMIN and AGENT can update everything
            if (request.title() != null) ticket.setTitle(request.title());
            if (request.description() != null) ticket.setDescription(request.description());
            if (request.priority() != null) ticket.setPriority(request.priority());
            if (request.category() != null) ticket.setCategory(request.category());
            if (request.status() != null) {
                ticket.setStatus(request.status());
                if ((request.status() == TicketStatus.RESOLVED || request.status() == TicketStatus.CLOSED)
                        && ticket.getResolvedAt() == null) {
                    ticket.setResolvedAt(LocalDateTime.now());
                }
            }
            if (request.assigneeId() != null) {
                User assignee = userRepository.findById(request.assigneeId())
                        .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.assigneeId()));
                ticket.setAssignee(assignee);
            }
        }

        Ticket saved = ticketRepository.save(ticket);
        long commentCount = commentRepository.countByTicketId(saved.getId());
        return TicketResponse.from(saved, commentCount);
    }

    @Transactional
    public TicketResponse assignTicket(UUID id, AssignTicketRequest request, User currentUser) {
        if (currentUser.getRole() != UserRole.ADMIN && currentUser.getRole() != UserRole.AGENT) {
            throw new UnauthorizedException("Only ADMIN and AGENT can assign tickets");
        }

        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket", "id", id));

        User assignee = userRepository.findById(request.assigneeId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.assigneeId()));

        ticket.setAssignee(assignee);
        if (ticket.getStatus() == TicketStatus.OPEN) {
            ticket.setStatus(TicketStatus.IN_PROGRESS);
        }

        Ticket saved = ticketRepository.save(ticket);
        long commentCount = commentRepository.countByTicketId(saved.getId());
        return TicketResponse.from(saved, commentCount);
    }

    @Transactional
    public void deleteTicket(UUID id, User currentUser) {
        if (currentUser.getRole() != UserRole.ADMIN) {
            throw new UnauthorizedException("Only ADMIN can delete tickets");
        }

        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket", "id", id));

        ticketRepository.delete(ticket);
    }
}
