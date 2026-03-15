package com.company.ticketsystem.service;

import com.company.ticketsystem.dto.request.CreateCommentRequest;
import com.company.ticketsystem.dto.response.CommentResponse;
import com.company.ticketsystem.exception.BadRequestException;
import com.company.ticketsystem.exception.ResourceNotFoundException;
import com.company.ticketsystem.exception.UnauthorizedException;
import com.company.ticketsystem.model.Client;
import com.company.ticketsystem.model.Comment;
import com.company.ticketsystem.model.Ticket;
import com.company.ticketsystem.model.User;
import com.company.ticketsystem.model.enums.UserRole;
import com.company.ticketsystem.repository.ClientRepository;
import com.company.ticketsystem.repository.CommentRepository;
import com.company.ticketsystem.repository.TicketRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CommentService {

    private final CommentRepository commentRepository;
    private final TicketRepository ticketRepository;
    private final ClientRepository clientRepository;

    @Transactional
    public CommentResponse addComment(UUID ticketId, CreateCommentRequest request, User currentUser) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket", "id", ticketId));

        // Clients can only comment on their own tickets and cannot create internal comments
        if (currentUser.getRole() == UserRole.CLIENT) {
            Client client = clientRepository.findByUserId(currentUser.getId())
                    .orElseThrow(() -> new BadRequestException("No client profile found for this user"));
            if (ticket.getClient() == null || !ticket.getClient().getId().equals(client.getId())) {
                throw new UnauthorizedException("You can only comment on your own tickets");
            }
            if (request.internal()) {
                throw new BadRequestException("Clients cannot create internal comments");
            }
        }

        // Developers can only comment on assigned tickets
        if (currentUser.getRole() == UserRole.DEVELOPER) {
            if (ticket.getAssignee() == null || !ticket.getAssignee().getId().equals(currentUser.getId())) {
                throw new UnauthorizedException("Developers can only comment on their assigned tickets");
            }
        }

        Comment comment = Comment.builder()
                .ticket(ticket)
                .author(currentUser)
                .content(request.content())
                .internal(currentUser.getRole() != UserRole.CLIENT && request.internal())
                .build();

        Comment saved = commentRepository.save(comment);
        return CommentResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public List<CommentResponse> getComments(UUID ticketId, User currentUser) {
        ticketRepository.findById(ticketId)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket", "id", ticketId));

        List<Comment> comments;

        if (currentUser.getRole() == UserRole.CLIENT) {
            comments = commentRepository.findPublicCommentsByTicketId(ticketId);
        } else {
            comments = commentRepository.findByTicketIdOrderByCreatedAtAsc(ticketId);
        }

        return comments.stream()
                .map(CommentResponse::from)
                .toList();
    }

    @Transactional
    public void deleteComment(UUID commentId, User currentUser) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new ResourceNotFoundException("Comment", "id", commentId));

        boolean isAdmin = currentUser.getRole() == UserRole.ADMIN;
        boolean isAuthor = comment.getAuthor() != null
                && comment.getAuthor().getId().equals(currentUser.getId());

        if (!isAdmin && !isAuthor) {
            throw new UnauthorizedException("You can only delete your own comments");
        }

        commentRepository.delete(comment);
    }
}
