package com.company.ticketsystem.dto.response;

import com.company.ticketsystem.model.Client;

import java.time.LocalDateTime;
import java.util.UUID;

public record ClientResponse(
        UUID id,
        String companyName,
        String contactName,
        String email,
        String phone,
        boolean active,
        LocalDateTime createdAt,
        UUID userId
) {
    public static ClientResponse from(Client client) {
        if (client == null) return null;
        return new ClientResponse(
                client.getId(),
                client.getCompanyName(),
                client.getContactName(),
                client.getEmail(),
                client.getPhone(),
                client.isActive(),
                client.getCreatedAt(),
                client.getUser() != null ? client.getUser().getId() : null
        );
    }
}
