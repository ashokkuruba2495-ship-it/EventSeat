# EventSeat – AI Prompts Documentation

## Project Overview
EventSeat is an event seat reservation and booking platform developed using React, Spring Boot, and PostgreSQL.

The application allows customers to browse events, temporarily hold seats, confirm bookings, view their bookings, and cancel reservations. Organizers can create events with fixed seat capacities.

## AI Tools Used
- ChatGPT – Development guidance, debugging, code assistance, and documentation.

## Prompts Used During Development

### 1. Project Architecture
"Help me design an event seat booking system using React, Spring Boot, and PostgreSQL. Explain the frontend, backend, database structure, and REST API architecture."

### 2. Authentication
"Help me implement customer registration and login using Spring Boot, Spring Security, and JWT authentication."

### 3. Event Management
"Help me implement REST APIs for creating events, retrieving events, and managing event capacity using Spring Boot and PostgreSQL."

### 4. Temporary Seat Reservation
"Help me implement temporary seat holds with an expiration time. Ensure users cannot reserve more seats than the available capacity."

### 5. Booking Confirmation
"Help me implement booking confirmation for an active seat hold, including transaction management and idempotency."

### 6. Booking Cancellation
"Help me implement booking cancellation so that only the booking owner can cancel and the cancelled seats become available again."

### 7. Concurrency Handling
"Explain how to prevent overselling when multiple customers attempt to reserve the same event seats simultaneously. Suggest database-level concurrency control."

### 8. Frontend Integration
"Help me connect React components to Spring Boot REST APIs using fetch, including authentication headers and error handling."

### 9. Debugging
"Help me troubleshoot Spring Boot, PostgreSQL, CORS, and frontend API integration errors."

### 10. Testing
"Help me test event creation, temporary seat holds, booking confirmation, cancellation, expiration, and concurrent seat reservations."

## Important Development Notes
- AI assistance was used for guidance, debugging, implementation suggestions, and documentation.
- Code was integrated and tested within the EventSeat project.
- API and booking workflows were verified locally.

## Technologies Used
- Frontend: React, Vite, JavaScript, CSS
- Backend: Java, Spring Boot, Spring Security
- Database: PostgreSQL (Neon)
- Build Tool: Maven
- Version Control: Git and GitHub

## Project Status
The core customer booking workflow has been implemented and tested locally. Deployment and final submission preparation are the remaining tasks.