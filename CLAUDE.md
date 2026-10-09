# CLAUDE.md — ticket-system

Spring Boot 3.2 REST API (tickets + JWT auth). Java 17, PostgreSQL. A Postman
collection is included.

- `docker-compose up --build` brings up the API on **:8080**; Swagger UI is at
  `/swagger-ui.html`.
- Running via `mvn spring-boot:run` instead needs **Postgres already listening on
  localhost** — the compose stack is the only thing that provides it.
- The React frontend lives in `frontend/`.
