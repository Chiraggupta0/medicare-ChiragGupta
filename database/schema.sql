-- MediCare Smart Hospital & Pharmacy Management System
-- PostgreSQL 15+ Schema (DDL)

DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS lab_bookings CASCADE;
DROP TABLE IF EXISTS lab_tests CASCADE;
DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS prescription_items CASCADE;
DROP TABLE IF EXISTS prescriptions CASCADE;
DROP TABLE IF EXISTS appointments CASCADE;
DROP TABLE IF EXISTS medicines CASCADE;
DROP TABLE IF EXISTS patients CASCADE;
DROP TABLE IF EXISTS doctors CASCADE;
DROP TABLE IF EXISTS users CASCADE;

CREATE TABLE users (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(120) NOT NULL,
    email           VARCHAR(150) NOT NULL UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,
    phone           VARCHAR(20),
    role            VARCHAR(20) NOT NULL CHECK (role IN ('ADMIN', 'DOCTOR', 'PATIENT', 'PHARMACIST')),
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_role ON users (role);
CREATE INDEX idx_users_email_lower ON users (LOWER(email));

CREATE TABLE doctors (
    id                  BIGSERIAL PRIMARY KEY,
    user_id             BIGINT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    specialization      VARCHAR(100) NOT NULL,
    qualifications      VARCHAR(255) NOT NULL,
    experience_years    INT NOT NULL CHECK (experience_years >= 0),
    consultation_fee    NUMERIC(10, 2) NOT NULL CHECK (consultation_fee >= 0),
    rating              NUMERIC(3, 2) NOT NULL DEFAULT 4.50 CHECK (rating >= 0 AND rating <= 5),
    bio                 TEXT,
    timings             TEXT NOT NULL,
    is_available        BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX idx_doctors_specialization ON doctors (specialization);
CREATE INDEX idx_doctors_available ON doctors (is_available);

CREATE TABLE patients (
    id                  BIGSERIAL PRIMARY KEY,
    user_id             BIGINT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    age                 INT CHECK (age >= 0 AND age <= 150),
    gender              VARCHAR(20),
    blood_group         VARCHAR(10),
    address             TEXT,
    allergies           TEXT,
    emergency_contact   VARCHAR(30)
);

CREATE TABLE appointments (
    id                  BIGSERIAL PRIMARY KEY,
    patient_id          BIGINT NOT NULL REFERENCES patients(id),
    doctor_id           BIGINT NOT NULL REFERENCES doctors(id),
    appointment_date    DATE NOT NULL,
    slot_time           TIME NOT NULL,
    reason              TEXT,
    status              VARCHAR(20) NOT NULL CHECK (status IN ('CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW')),
    created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Prevent double-booking at DB level while allowing re-booking of cancelled slots
CREATE UNIQUE INDEX uq_appointments_doctor_date_slot
    ON appointments (doctor_id, appointment_date, slot_time)
    WHERE status <> 'CANCELLED';

CREATE INDEX idx_appointments_doctor_date ON appointments (doctor_id, appointment_date);
CREATE INDEX idx_appointments_patient_date ON appointments (patient_id, appointment_date);

CREATE TABLE prescriptions (
    id                  BIGSERIAL PRIMARY KEY,
    appointment_id      BIGINT NOT NULL UNIQUE REFERENCES appointments(id),
    doctor_id           BIGINT NOT NULL REFERENCES doctors(id),
    patient_id          BIGINT NOT NULL REFERENCES patients(id),
    notes               TEXT,
    created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_prescriptions_patient ON prescriptions (patient_id);
CREATE INDEX idx_prescriptions_doctor ON prescriptions (doctor_id);

CREATE TABLE medicines (
    id                  BIGSERIAL PRIMARY KEY,
    name                VARCHAR(150) NOT NULL,
    category            VARCHAR(100) NOT NULL,
    description         TEXT,
    price               NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    stock               INT NOT NULL CHECK (stock >= 0),
    expiry_date         DATE NOT NULL,
    is_active           BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX idx_medicines_name_lower ON medicines (LOWER(name));
CREATE INDEX idx_medicines_category ON medicines (category);

CREATE TABLE prescription_items (
    id                  BIGSERIAL PRIMARY KEY,
    prescription_id     BIGINT NOT NULL REFERENCES prescriptions(id) ON DELETE CASCADE,
    medicine_id         BIGINT NOT NULL REFERENCES medicines(id),
    dose                VARCHAR(80) NOT NULL,
    frequency           VARCHAR(80) NOT NULL,
    duration            VARCHAR(80) NOT NULL,
    quantity            INT NOT NULL CHECK (quantity >= 1),
    is_deleted          BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX idx_prescription_items_rx ON prescription_items (prescription_id);

CREATE TABLE orders (
    id                  BIGSERIAL PRIMARY KEY,
    patient_id          BIGINT NOT NULL REFERENCES patients(id),
    prescription_id     BIGINT REFERENCES prescriptions(id),
    total_amount        NUMERIC(10, 2) NOT NULL CHECK (total_amount >= 0),
    status              VARCHAR(20) NOT NULL CHECK (status IN ('PENDING', 'DELIVERED', 'CANCELLED')),
    created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_orders_patient ON orders (patient_id);
CREATE INDEX idx_orders_status ON orders (status);

CREATE TABLE order_items (
    id                  BIGSERIAL PRIMARY KEY,
    order_id            BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    medicine_id         BIGINT NOT NULL REFERENCES medicines(id),
    qty                 INT NOT NULL CHECK (qty >= 1),
    price               NUMERIC(10, 2) NOT NULL CHECK (price >= 0)
);

CREATE INDEX idx_order_items_order ON order_items (order_id);

CREATE TABLE lab_tests (
    id                  BIGSERIAL PRIMARY KEY,
    name                VARCHAR(150) NOT NULL,
    description         TEXT,
    price               NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    turnaround_hours    INT NOT NULL CHECK (turnaround_hours >= 1)
);

CREATE TABLE lab_bookings (
    id                  BIGSERIAL PRIMARY KEY,
    patient_id          BIGINT NOT NULL REFERENCES patients(id),
    lab_test_id         BIGINT NOT NULL REFERENCES lab_tests(id),
    doctor_id           BIGINT REFERENCES doctors(id),
    appointment_id      BIGINT REFERENCES appointments(id),
    booking_date        DATE NOT NULL,
    status              VARCHAR(30) NOT NULL CHECK (status IN ('BOOKED', 'SAMPLE_COLLECTED', 'REPORT_READY')),
    report_url          TEXT,
    report_summary      TEXT,
    created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_lab_bookings_patient ON lab_bookings (patient_id);
CREATE INDEX idx_lab_bookings_status ON lab_bookings (status);

CREATE TABLE reviews (
    id                  BIGSERIAL PRIMARY KEY,
    doctor_id           BIGINT NOT NULL REFERENCES doctors(id),
    patient_id          BIGINT NOT NULL REFERENCES patients(id),
    appointment_id      BIGINT UNIQUE REFERENCES appointments(id),
    rating              INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment             TEXT,
    created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_reviews_doctor ON reviews (doctor_id);
