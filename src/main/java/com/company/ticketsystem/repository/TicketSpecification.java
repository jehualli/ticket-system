package com.company.ticketsystem.repository;

import com.company.ticketsystem.dto.request.TicketFilterRequest;
import com.company.ticketsystem.model.Ticket;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

public class TicketSpecification {

    private TicketSpecification() {
    }

    public static Specification<Ticket> withFilters(TicketFilterRequest filter) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (filter != null) {
                if (filter.status() != null) {
                    predicates.add(cb.equal(root.get("status"), filter.status()));
                }
                if (filter.priority() != null) {
                    predicates.add(cb.equal(root.get("priority"), filter.priority()));
                }
                if (filter.category() != null) {
                    predicates.add(cb.equal(root.get("category"), filter.category()));
                }
                if (filter.clientId() != null) {
                    predicates.add(cb.equal(root.get("client").get("id"), filter.clientId()));
                }
                if (filter.assigneeId() != null) {
                    predicates.add(cb.equal(root.get("assignee").get("id"), filter.assigneeId()));
                }
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    public static Specification<Ticket> withFiltersAndClientId(TicketFilterRequest filter, UUID clientId) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            predicates.add(cb.equal(root.get("client").get("id"), clientId));

            if (filter != null) {
                if (filter.status() != null) {
                    predicates.add(cb.equal(root.get("status"), filter.status()));
                }
                if (filter.priority() != null) {
                    predicates.add(cb.equal(root.get("priority"), filter.priority()));
                }
                if (filter.category() != null) {
                    predicates.add(cb.equal(root.get("category"), filter.category()));
                }
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    public static Specification<Ticket> withFiltersAndAssigneeId(TicketFilterRequest filter, UUID assigneeId) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            predicates.add(cb.equal(root.get("assignee").get("id"), assigneeId));

            if (filter != null) {
                if (filter.status() != null) {
                    predicates.add(cb.equal(root.get("status"), filter.status()));
                }
                if (filter.priority() != null) {
                    predicates.add(cb.equal(root.get("priority"), filter.priority()));
                }
                if (filter.category() != null) {
                    predicates.add(cb.equal(root.get("category"), filter.category()));
                }
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
