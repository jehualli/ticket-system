package com.company.ticketsystem.controller;

import com.company.ticketsystem.dto.request.AssignTicketRequest;
import com.company.ticketsystem.dto.request.CreateCommentRequest;
import com.company.ticketsystem.dto.request.CreateTicketRequest;
import com.company.ticketsystem.dto.request.TicketFilterRequest;
import com.company.ticketsystem.dto.request.UpdateTicketRequest;
import com.company.ticketsystem.dto.response.CommentResponse;
import com.company.ticketsystem.dto.response.PageResponse;
import com.company.ticketsystem.dto.response.TicketResponse;
import com.company.ticketsystem.model.User;
import com.company.ticketsystem.model.enums.TicketCategory;
import com.company.ticketsystem.model.enums.TicketPriority;
import com.company.ticketsystem.model.enums.TicketStatus;
import com.company.ticketsystem.service.CommentService;
import com.company.ticketsystem.service.TicketService;
import com.company.ticketsystem.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/tickets")
@RequiredArgsConstructor
@Tag(name = "Tickets", description = "Ticket management endpoints")
public class TicketController {

    private final TicketService ticketService;
    private final CommentService commentService;
    private final UserService userService;

    @GetMapping
    @Operation(summary = "Get tickets (filtered by role and optional filters)")
    public ResponseEntity<PageResponse<TicketResponse>> getTickets(
            @RequestParam(required = false) TicketStatus status,
            @RequestParam(required = false) TicketPriority priority,
            @RequestParam(required = false) TicketCategory category,
            @RequestParam(required = false) UUID clientId,
            @RequestParam(required = false) UUID assigneeId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {

        User currentUser = userService.getCurrentUserEntity();
        TicketFilterRequest filter = new TicketFilterRequest(status, priority, category, clientId, assigneeId);

        Sort sort = sortDir.equalsIgnoreCase("asc")
                ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        return ResponseEntity.ok(PageResponse.from(ticketService.getTickets(filter, pageable, currentUser)));
    }

    @PostMapping
    @Operation(summary = "Create a new ticket")
    public ResponseEntity<TicketResponse> createTicket(@Valid @RequestBody CreateTicketRequest request) {
        User currentUser = userService.getCurrentUserEntity();
        return ResponseEntity.status(HttpStatus.CREATED).body(ticketService.createTicket(request, currentUser));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get ticket by ID")
    public ResponseEntity<TicketResponse> getTicketById(@PathVariable UUID id) {
        User currentUser = userService.getCurrentUserEntity();
        return ResponseEntity.ok(ticketService.getTicketById(id, currentUser));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update ticket")
    public ResponseEntity<TicketResponse> updateTicket(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateTicketRequest request) {
        User currentUser = userService.getCurrentUserEntity();
        return ResponseEntity.ok(ticketService.updateTicket(id, request, currentUser));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete ticket (ADMIN only)")
    public ResponseEntity<Void> deleteTicket(@PathVariable UUID id) {
        User currentUser = userService.getCurrentUserEntity();
        ticketService.deleteTicket(id, currentUser);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/assign")
    @Operation(summary = "Assign ticket to a user (ADMIN/AGENT only)")
    public ResponseEntity<TicketResponse> assignTicket(
            @PathVariable UUID id,
            @Valid @RequestBody AssignTicketRequest request) {
        User currentUser = userService.getCurrentUserEntity();
        return ResponseEntity.ok(ticketService.assignTicket(id, request, currentUser));
    }

    @GetMapping("/{ticketId}/comments")
    @Operation(summary = "Get comments for a ticket")
    public ResponseEntity<List<CommentResponse>> getComments(@PathVariable UUID ticketId) {
        User currentUser = userService.getCurrentUserEntity();
        return ResponseEntity.ok(commentService.getComments(ticketId, currentUser));
    }

    @PostMapping("/{ticketId}/comments")
    @Operation(summary = "Add a comment to a ticket")
    public ResponseEntity<CommentResponse> addComment(
            @PathVariable UUID ticketId,
            @Valid @RequestBody CreateCommentRequest request) {
        User currentUser = userService.getCurrentUserEntity();
        return ResponseEntity.status(HttpStatus.CREATED).body(commentService.addComment(ticketId, request, currentUser));
    }

    @DeleteMapping("/{ticketId}/comments/{commentId}")
    @Operation(summary = "Delete a comment")
    public ResponseEntity<Void> deleteComment(
            @PathVariable UUID ticketId,
            @PathVariable UUID commentId) {
        User currentUser = userService.getCurrentUserEntity();
        commentService.deleteComment(commentId, currentUser);
        return ResponseEntity.noContent().build();
    }
}
