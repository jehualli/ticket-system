package com.company.ticketsystem.config;

import com.company.ticketsystem.model.Client;
import com.company.ticketsystem.model.User;
import com.company.ticketsystem.model.enums.UserRole;
import com.company.ticketsystem.repository.ClientRepository;
import com.company.ticketsystem.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Slf4j
@Configuration
@RequiredArgsConstructor
public class DataInitializer {

    private final UserRepository userRepository;
    private final ClientRepository clientRepository;
    private final PasswordEncoder passwordEncoder;

    @Bean
    public CommandLineRunner seedData() {
        return args -> {
            seedUser("System Admin",    "admin@company.com",     "Admin@123",     UserRole.ADMIN);
            seedUser("Support Agent",   "agent@company.com",     "Agent@123",     UserRole.AGENT);
            seedUser("John Developer",  "dev1@company.com",      "Dev@123",       UserRole.DEVELOPER);
            seedUser("Jane Developer",  "dev2@company.com",      "Dev@123",       UserRole.DEVELOPER);

            User alice = seedUser("Alice Smith", "client1@acme.com",    "Client@123", UserRole.CLIENT);
            User bob   = seedUser("Bob Johnson", "client2@techstart.io","Client@123", UserRole.CLIENT);

            seedClient("Acme Corporation", "Alice Smith", "client1@acme.com",     "+1-555-0101", alice);
            seedClient("TechStart Inc.",   "Bob Johnson", "client2@techstart.io", "+1-555-0202", bob);

            log.info("=== Seed data ready ===");
            log.info("  Admin:     admin@company.com / Admin@123");
            log.info("  Agent:     agent@company.com / Agent@123");
            log.info("  Dev 1:     dev1@company.com  / Dev@123");
            log.info("  Dev 2:     dev2@company.com  / Dev@123");
            log.info("  Client 1:  client1@acme.com  / Client@123");
            log.info("  Client 2:  client2@techstart.io / Client@123");
        };
    }

    private User seedUser(String name, String email, String password, UserRole role) {
        return userRepository.findByEmail(email).orElseGet(() -> {
            User user = new User();
            user.setName(name);
            user.setEmail(email);
            user.setPassword(passwordEncoder.encode(password));
            user.setRole(role);
            user.setActive(true);
            User saved = userRepository.save(user);
            log.info("Created user: {} ({})", email, role);
            return saved;
        });
    }

    private void seedClient(String companyName, String contactName, String email, String phone, User user) {
        if (user == null) return;
        clientRepository.findByUserId(user.getId()).orElseGet(() -> {
            Client client = new Client();
            client.setCompanyName(companyName);
            client.setContactName(contactName);
            client.setEmail(email);
            client.setPhone(phone);
            client.setActive(true);
            client.setUser(user);
            Client saved = clientRepository.save(client);
            log.info("Created client: {}", companyName);
            return saved;
        });
    }
}
