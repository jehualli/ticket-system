package com.company.ticketsystem.service;

import com.company.ticketsystem.dto.request.CreateClientRequest;
import com.company.ticketsystem.dto.request.UpdateClientRequest;
import com.company.ticketsystem.dto.response.ClientResponse;
import com.company.ticketsystem.exception.BadRequestException;
import com.company.ticketsystem.exception.ResourceNotFoundException;
import com.company.ticketsystem.model.Client;
import com.company.ticketsystem.model.User;
import com.company.ticketsystem.model.enums.UserRole;
import com.company.ticketsystem.repository.ClientRepository;
import com.company.ticketsystem.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ClientService {

    private final ClientRepository clientRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public ClientResponse createClient(CreateClientRequest request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new BadRequestException("Email already in use: " + request.email());
        }
        if (clientRepository.existsByEmail(request.email())) {
            throw new BadRequestException("Client with this email already exists: " + request.email());
        }

        User user = User.builder()
                .name(request.contactName())
                .email(request.email())
                .password(passwordEncoder.encode(request.password()))
                .role(UserRole.CLIENT)
                .active(true)
                .build();
        user = userRepository.save(user);

        Client client = Client.builder()
                .companyName(request.companyName())
                .contactName(request.contactName())
                .email(request.email())
                .phone(request.phone())
                .active(true)
                .user(user)
                .build();

        Client saved = clientRepository.save(client);
        return ClientResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public Page<ClientResponse> getClients(Pageable pageable) {
        return clientRepository.findAll(pageable).map(ClientResponse::from);
    }

    @Transactional(readOnly = true)
    public ClientResponse getClientById(UUID id) {
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Client", "id", id));
        return ClientResponse.from(client);
    }

    @Transactional(readOnly = true)
    public ClientResponse getClientByUserId(UUID userId) {
        Client client = clientRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Client", "userId", userId));
        return ClientResponse.from(client);
    }

    @Transactional
    public ClientResponse updateClient(UUID id, UpdateClientRequest request) {
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Client", "id", id));

        if (request.companyName() != null && !request.companyName().isBlank()) {
            client.setCompanyName(request.companyName());
        }
        if (request.contactName() != null && !request.contactName().isBlank()) {
            client.setContactName(request.contactName());
        }
        if (request.phone() != null) {
            client.setPhone(request.phone());
        }
        if (request.active() != null) {
            client.setActive(request.active());
        }

        Client saved = clientRepository.save(client);
        return ClientResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public Client getClientEntityByUserId(UUID userId) {
        return clientRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Client profile not found for user", "userId", userId));
    }
}
