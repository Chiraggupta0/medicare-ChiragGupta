# MediCare — Smart Hospital & Pharmacy Management System

A full-stack, role-based Hospital & Pharmacy Management System built with **React**, **Java Spring Boot 3**, and **PostgreSQL**. Everything runs end-to-end across all four user roles (**Patient**, **Doctor**, **Pharmacist**, **Admin**) with real database persistence, JWT authentication, strict backend RBAC, and business rule enforcement.

---

## Tech Stack & Versions

| Layer | Choice | Key Libraries |
| :--- | :--- | :--- |
| **Frontend** | **React 18** (Vite) | React Router v7, Axios, Tailwind CSS v3, Recharts, Lucide React |
| **Backend** | **Java 21 + Spring Boot 3.4.1** | Spring Web, Spring Security, JWT (`jjwt 0.12.6`), Spring Data JPA / Hibernate, Bean Validation, Springdoc OpenAPI (Swagger) |
| **Database** | **PostgreSQL 17** | Relational schema with FKs, `CHECK` constraints, partial unique index (`uq_appointments_doctor_date_slot`), `schema.sql`, `seed.sql`, and `medicare_dump.sql` |

---

## Demo Accounts (Pre-Seeded)

| Role | Email | Password | What to Showcase |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@medicare.in` | `admin123` | Live KPI dashboard, 7-day charts, CSV export, manage doctors/patients/appointments |
| **Doctor** | `dr.rao@medicare.in` | `doctor123` | Today's Queue in slot order, mark Complete/No-show, write digital prescriptions, order lab tests |
| **Patient** | `priya@medicare.in` | `patient123` | Search doctors (by name/specialization/symptom), live slot booking, Rx PDF print, order medicines, track lab tests |
| **Pharmacist** | `pharma@medicare.in` | `pharma123` | Medicine master CRUD, low-stock (`<10`) & expired alerts, order fulfilment (`Pending` → `Delivered`) |

*(Additional seeded doctors: `dr.khan@medicare.in`, `dr.iyer@medicare.in`, `dr.nair@medicare.in`, `dr.shah@medicare.in`, `dr.das@medicare.in` with password `doctor123`.)*

---

## Screenshot
<img width="1711" height="937" alt="Screenshot 2026-12-08 235907" src="https://github.com/user-attachments/assets/f39a9fbb-be2c-44a7-9a35-3fbd8ff3887d" />
<img width="1897" height="871" alt="Screenshot 2026-12-09 001302" src="https://github.com/user-attachments/assets/de633d71-3fce-437c-93c5-8b398a1eb827" />
<img width="1897" height="862" alt="Screenshot 2026-12-09 001332" src="https://github.com/user-attachments/assets/8ee17b20-3247-4ca2-b61b-0f195f9037b3" />
<img width="1902" height="872" alt="Screenshot 2026-12-09 001352" src="https://github.com/user-attachments/assets/63c82720-6bb8-4a60-82c9-e3115a35946c" />
<img width="1892" height="866" alt="Screenshot 2026-12-09 001409" src="https://github.com/user-attachments/assets/7cce8630-ad60-4f14-86ec-141d37f10a70" />
<img width="1917" height="866" alt="Screenshot 2026-12-09 001443" src="https://github.com/user-attachments/assets/b4e44c86-60e1-49e8-8a90-bfb31171e923" />


## Folder Structure

```text
medicare/
├── README.md
├── .gitignore
├── frontend/                  # React + Vite + Tailwind + Recharts app
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── api/               # Axios client + JWT interceptor
│       ├── components/        # Layout, ProtectedRoute, PrescriptionEditorModal, UI kit
│       ├── context/           # AuthContext, CartContext, ToastContext
│       └── pages/             # Login, Profile, Patient, Doctor, Pharmacist, Admin portals
├── backend/                   # Java 21 + Spring Boot 3 REST API
│   ├── .env.example
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/medicare/api/
│       │   ├── config/        # SecurityConfig, OpenApiConfig, DataSeeder
│       │   ├── controller/    # REST endpoints with @PreAuthorize RBAC
│       │   ├── dto/           # Validated request/response records
│       │   ├── entity/        # JPA entities
│       │   ├── exception/     # GlobalExceptionHandler (400/401/403/404/409)
│       │   ├── repository/    # JPA repositories + pessimistic locks
│       │   ├── security/      # JwtService, JwtAuthenticationFilter, UserPrincipal
│       │   └── service/       # Core business logic & validations
│       └── test/              # Integration tests (RBAC, double-booking, stock rules)
├── database/
│   ├── schema.sql             # PostgreSQL DDL (tables, FKs, indexes, constraints)
│   ├── seed.sql               # Seed SQL script
│   └── medicare_dump.sql      # Full pg_dump (schema + data)
└── docs/
    ├── ER_diagram.md          # Mermaid ER diagram
    └── MediCare_Postman_Collection.json
```

---

## 10-Minute Setup Guide

### 1. Database Setup & Restore (PostgreSQL)

Create the database and restore the full dump in one command:

```bash
createdb -U postgres medicare
psql -U postgres -d medicare -f database/medicare_dump.sql
```

*(Alternatively, run `database/schema.sql` and `database/seed.sql`, or run `schema.sql` and start the backend which auto-seeds via `DataSeeder` if `users` is empty.)*

### 2. Backend Setup (Spring Boot — Port `8080`)

```bash
cd backend
cp .env.example .env
# Set DB_PASSWORD to your PostgreSQL password if not 'postgres'
set DB_PASSWORD=your_postgres_password
mvn spring-boot:run
```

- API Base URL: `http://localhost:8080/api`
- Swagger UI: `http://localhost:8080/swagger-ui.html`

### 3. Frontend Setup (React + Vite — Port `5173`)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

- App URL: `http://localhost:5173`

---

## Core Business Rules & Edge Cases Handled

1. **No Double-Booking (`409 Conflict`)**: Enforced both in `AppointmentService` and at the PostgreSQL level via a partial unique index:
   `CREATE UNIQUE INDEX uq_appointments_doctor_date_slot ON appointments (doctor_id, appointment_date, slot_time) WHERE status <> 'CANCELLED';`
   Concurrent requests for the same slot are rejected cleanly with `409 Conflict: "Slot already booked"`.
2. **Invalid Date/Slot Prevention (`400 Bad Request`)**: Rejects past dates, past times on the current day, doctor weekly-off days (e.g., Sunday), and times outside the doctor's configured consultation grid.
3. **Patient Overlapping Appointment Guard (`409 Conflict`)**: Prevents a patient from holding two `CONFIRMED` appointments at the exact same date and time with different doctors.
4. **Atomic Medicine Stock Decrement & Expiry Validation (`400 Bad Request`)**: Checkout runs inside `@Transactional` with `PESSIMISTIC_WRITE` row locking (`SELECT ... FOR UPDATE`), aggregates duplicate items in cart, rejects stock `0` (`"out of stock"`), rejects `qty > stock` (`"Only X left in stock"`), and rejects expired medicines (`expiry_date < today`).
5. **Doctor Deactivation After Booking**: Deactivating a doctor (`is_available = false`) immediately removes them from doctor search and blocks new bookings (`400/404`), while preserving all existing and historical appointments.
6. **Soft-Delete in Prescriptions & Account Deactivation**: Editing a prescription marks removed items with `is_deleted = true` instead of breaking historical links; patients/doctors/medicines are deactivated (`is_active = false`) rather than hard-deleted so audit and medical histories remain intact.
7. **Strict Backend RBAC (`401` / `403`)**: Every protected API checks JWT signature, active status, role (`@PreAuthorize`), and resource ownership (patients see only their own appointments/Rx/orders/labs; doctors see only their own queue/patients).

---

## Running Automated Tests

```bash
cd backend
mvn test
```

Runs Spring Boot integration tests verifying JWT RBAC (`401`/`403`), symptom-based doctor search, double-booking (`409`), past/weekly-off slot rejection (`400`), medicine stock decrement & expiry checks (`400`), prescription ownership (`403`), and live admin analytics.

---

## Limitations / Simulated Features

- Payments, SMS/email reminders, and video consultations are out of scope per specification; bookings, orders, and lab test workflows complete directly via REST APIs.
- Lab report download provides a print-ready summary report modal (`window.print()` PDF export) rather than external S3 file storage.
