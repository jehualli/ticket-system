package com.company.ticketsystem.dto.request;

import jakarta.validation.constraints.Size;

public record UpdateClientRequest(
        @Size(max = 150, message = "Company name must not exceed 150 characters")
        String companyName,

        @Size(max = 100, message = "Contact name must not exceed 100 characters")
        String contactName,

        @Size(max = 30, message = "Phone must not exceed 30 characters")
        String phone,

        Boolean active
) {
}
