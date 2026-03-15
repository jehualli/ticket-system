# Ticket System

A production-ready company ticket management REST API built with Java 17, Spring Boot 3.2, PostgreSQL, and JWT authentication.

---

## Quick Start with Docker

The fastest way to get running is Docker Compose:

```bash
# Clone / navigate to the project
cd ticket-system

# Build and start all services (PostgreSQL + App)
docker-compose up --build

# App will be available at:
#   API:     http://localhost:8080
#   Swagger: http://localhost:8080/swagger-ui.html
```

To stop:
```bash
docker-compose down
# To also remove the database volume:
docker-compose down -v
```

---

## Local Development Setup

### Prerequisites
- Java 17+
- Maven 3.8+
- PostgreSQL 15+

### Steps

1. Create the database:
```sql
CREATE DATABASE ticketdb;
```

2. Copy the environment template:
```bash
cp .env.example .env
# Edit .env with your local values
```

3. Run the application:
```bash
mvn spring-boot:run
```

4. Run tests:
```bash
mvn test
```

5. Build JAR:
```bash
mvn clean package -DskipTests
java -jar target/ticket-system-1.0.0.jar
```

---

## Default Credentials

| Role      | Email                     | Password    |
|-----------|---------------------------|-------------|
| ADMIN     | admin@company.com         | Admin@123   |
| AGENT     | agent@company.com         | Agent@123   |
| DEVELOPER | developer@company.com     | Dev@12345   |
| DEVELOPER | developer2@company.com    | Dev@12345   |
| CLIENT    | alice@acmecorp.com        | Client@123  |
| CLIENT    | bob@techstart.io          | Client@123  |

---

## API Endpoints

### Authentication
| Method | Endpoint         | Description              | Auth Required |
|--------|------------------|--------------------------|---------------|
| POST   | /api/auth/login  | Login, returns JWT token | No            |
| GET    | /api/auth/me     | Get current user info    | Yes           |

### Users (ADMIN only)
| Method | Endpoint         | Description      |
|--------|------------------|------------------|
| GET    | /api/users       | List all users   |
| POST   | /api/users       | Create user      |
| GET    | /api/users/{id}  | Get user by ID   |
| PUT    | /api/users/{id}  | Update user      |

### Clients (ADMIN / AGENT)
| Method | Endpoint           | Description        |
|--------|--------------------|--------------------|
| GET    | /api/clients       | List all clients   |
| POST   | /api/clients       | Create client      |
| GET    | /api/clients/{id}  | Get client by ID   |
| PUT    | /api/clients/{id}  | Update client      |

### Tickets (role-filtered)
| Method | Endpoint                              | Description                    |
|--------|---------------------------------------|--------------------------------|
| GET    | /api/tickets                          | List tickets (filtered by role)|
| POST   | /api/tickets                          | Create ticket                  |
| GET    | /api/tickets/{id}                     | Get ticket by ID               |
| PUT    | /api/tickets/{id}                     | Update ticket                  |
| DELETE | /api/tickets/{id}                     | Delete ticket (ADMIN only)     |
| PUT    | /api/tickets/{id}/assign              | Assign ticket (ADMIN/AGENT)    |
| GET    | /api/tickets/{ticketId}/comments      | Get comments                   |
| POST   | /api/tickets/{ticketId}/comments      | Add comment                    |
| DELETE | /api/tickets/{ticketId}/comments/{id} | Delete comment                 |

### Dashboard (ADMIN / AGENT)
| Method | Endpoint               | Description           |
|--------|------------------------|-----------------------|
| GET    | /api/dashboard/stats   | Get system statistics |

### Ticket Query Params (GET /api/tickets)
| Param      | Type           | Description           |
|------------|----------------|-----------------------|
| status     | TicketStatus   | Filter by status      |
| priority   | TicketPriority | Filter by priority    |
| category   | TicketCategory | Filter by category    |
| clientId   | UUID           | Filter by client      |
| assigneeId | UUID           | Filter by assignee    |
| page       | int            | Page number (0-based) |
| size       | int            | Page size (default 20)|
| sortBy     | String         | Field to sort by      |
| sortDir    | asc/desc       | Sort direction        |

---

## Role Permissions Matrix

| Action                       | ADMIN | AGENT | DEVELOPER | CLIENT |
|------------------------------|-------|-------|-----------|--------|
| Create/manage users          | YES   | NO    | NO        | NO     |
| Create/manage clients        | YES   | YES   | NO        | NO     |
| View all tickets             | YES   | YES   | NO        | NO     |
| View assigned tickets only   | -     | -     | YES       | -      |
| View own tickets only        | -     | -     | -         | YES    |
| Create tickets               | YES   | YES   | NO        | YES    |
| Update any ticket            | YES   | YES   | NO        | NO     |
| Update assigned ticket       | -     | -     | YES       | -      |
| Update own ticket            | -     | -     | -         | YES*   |
| Assign tickets               | YES   | YES   | NO        | NO     |
| Delete tickets               | YES   | NO    | NO        | NO     |
| Add public comments          | YES   | YES   | YES       | YES    |
| Add internal comments        | YES   | YES   | YES       | NO     |
| View internal comments       | YES   | YES   | YES       | NO     |
| Dashboard stats              | YES   | YES   | NO        | NO     |

*Clients can only update title/description of their own tickets.

---

## Environment Variables

| Variable              | Default                          | Description                       |
|-----------------------|----------------------------------|-----------------------------------|
| DB_URL                | jdbc:postgresql://localhost:5432/ticketdb | PostgreSQL JDBC URL     |
| DB_USERNAME           | postgres                         | Database username                 |
| DB_PASSWORD           | postgres                         | Database password                 |
| JWT_SECRET            | (built-in dev key)               | HMAC-SHA256 secret (Base64)       |
| JWT_EXPIRATION        | 86400000                         | Token TTL in milliseconds (24h)   |
| MAIL_HOST             | smtp.gmail.com                   | SMTP host                         |
| MAIL_PORT             | 587                              | SMTP port                         |
| MAIL_USERNAME         | (empty)                          | SMTP username                     |
| MAIL_PASSWORD         | (empty)                          | SMTP password / app password      |
| PORT                  | 8080                             | Server port                       |
| SPRING_PROFILES_ACTIVE| (none)                           | Active profile: prod              |

---

## Authentication Flow

1. POST `/api/auth/login` with `{ "email": "...", "password": "..." }`
2. Receive `{ "token": "eyJ...", "tokenType": "Bearer", ... }`
3. Include in all subsequent requests: `Authorization: Bearer eyJ...`

---

## Data Models

### Enumerations

**UserRole:** `ADMIN` | `AGENT` | `DEVELOPER` | `CLIENT`

**TicketStatus:** `OPEN` | `IN_PROGRESS` | `PENDING` | `RESOLVED` | `CLOSED`

**TicketPriority:** `LOW` | `MEDIUM` | `HIGH` | `CRITICAL`

**TicketCategory:** `BUG` | `FEATURE` | `SUPPORT` | `BILLING` | `OTHER`

---

## Tech Stack

- **Java 17** + **Spring Boot 3.2.3**
- **Spring Security** with JWT (jjwt 0.12.5)
- **Spring Data JPA** + **Hibernate**
- **PostgreSQL 15**
- **Flyway** for database migrations
- **SpringDoc OpenAPI 2.3** (Swagger UI)
- **Lombok** for boilerplate reduction
- **Docker** + **Docker Compose**
- **Maven** build system
