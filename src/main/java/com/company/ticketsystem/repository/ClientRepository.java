package com.company.ticketsystem.repository;

import com.company.ticketsystem.model.Client;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface ClientRepository extends JpaRepository<Client, UUID> {

    Optional<Client> findByUserId(UUID userId);

    Optional<Client> findByEmail(String email);

    boolean existsByEmail(String email);
}
