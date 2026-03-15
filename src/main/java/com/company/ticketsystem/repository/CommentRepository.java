package com.company.ticketsystem.repository;

import com.company.ticketsystem.model.Comment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface CommentRepository extends JpaRepository<Comment, UUID> {

    List<Comment> findByTicketIdOrderByCreatedAtAsc(UUID ticketId);

    @Query("SELECT c FROM Comment c WHERE c.ticket.id = :ticketId AND c.internal = false ORDER BY c.createdAt ASC")
    List<Comment> findPublicCommentsByTicketId(@Param("ticketId") UUID ticketId);

    long countByTicketId(UUID ticketId);
}
