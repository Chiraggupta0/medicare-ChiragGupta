-- MediCare Smart Hospital & Pharmacy Management System
-- PostgreSQL Seed Data
-- Demo Passwords:
--   admin@medicare.in   -> admin123
--   pharma@medicare.in  -> pharma123
--   dr.*@medicare.in    -> doctor123
--   priya@medicare.in   -> patient123 (and other patients)

-- 1. Users (13 total)
INSERT INTO users (id, name, email, password_hash, phone, role, is_active) VALUES
(1, 'Hospital Admin', 'admin@medicare.in', '$2a$10$HDHvO.H.fEK3peoQuZgGpeTRtBiU/OY53P5ypiSE7q7BKGcN4.wUy', '9876500001', 'ADMIN', TRUE),
(2, 'Rohan Verma (Pharmacist)', 'pharma@medicare.in', '$2a$10$d3yQW4cMds8UxGrYkNTeO.F4n3FA3UMrDSpyy.9FSOxqzlfx1QMqm', '9876500002', 'PHARMACIST', TRUE),
(3, 'Dr. Ananya Rao', 'dr.rao@medicare.in', '$2a$10$r/YreIdJ.Vvr8bW8yhq1seA3F3b.ma1DFjiCMl.C9dhblqBAe/FGC', '9876510001', 'DOCTOR', TRUE),
(4, 'Dr. Vikram Khan', 'dr.khan@medicare.in', '$2a$10$r/YreIdJ.Vvr8bW8yhq1seA3F3b.ma1DFjiCMl.C9dhblqBAe/FGC', '9876510002', 'DOCTOR', TRUE),
(5, 'Dr. Meera Iyer', 'dr.iyer@medicare.in', '$2a$10$r/YreIdJ.Vvr8bW8yhq1seA3F3b.ma1DFjiCMl.C9dhblqBAe/FGC', '9876510003', 'DOCTOR', TRUE),
(6, 'Dr. Arjun Nair', 'dr.nair@medicare.in', '$2a$10$r/YreIdJ.Vvr8bW8yhq1seA3F3b.ma1DFjiCMl.C9dhblqBAe/FGC', '9876510004', 'DOCTOR', TRUE),
(7, 'Dr. Kavya Shah', 'dr.shah@medicare.in', '$2a$10$r/YreIdJ.Vvr8bW8yhq1seA3F3b.ma1DFjiCMl.C9dhblqBAe/FGC', '9876510005', 'DOCTOR', TRUE),
(8, 'Dr. Rohit Das', 'dr.das@medicare.in', '$2a$10$r/YreIdJ.Vvr8bW8yhq1seA3F3b.ma1DFjiCMl.C9dhblqBAe/FGC', '9876510006', 'DOCTOR', TRUE),
(9, 'Priya Patel', 'priya@medicare.in', '$2a$10$y41jG.N4fUH0gGEptlQgvus5sGReqfL4JQUY3oU.0IoDzbFNNBgTC', '9876520001', 'PATIENT', TRUE),
(10, 'Aarav Sharma', 'aarav@medicare.in', '$2a$10$y41jG.N4fUH0gGEptlQgvus5sGReqfL4JQUY3oU.0IoDzbFNNBgTC', '9876520002', 'PATIENT', TRUE),
(11, 'Rohan Mehta', 'rohan@medicare.in', '$2a$10$y41jG.N4fUH0gGEptlQgvus5sGReqfL4JQUY3oU.0IoDzbFNNBgTC', '9876520003', 'PATIENT', TRUE),
(12, 'Sneha Reddy', 'sneha@medicare.in', '$2a$10$y41jG.N4fUH0gGEptlQgvus5sGReqfL4JQUY3oU.0IoDzbFNNBgTC', '9876520004', 'PATIENT', TRUE),
(13, 'Kabir Joshi', 'kabir@medicare.in', '$2a$10$y41jG.N4fUH0gGEptlQgvus5sGReqfL4JQUY3oU.0IoDzbFNNBgTC', '9876520005', 'PATIENT', TRUE);

SELECT setval('users_id_seq', (SELECT MAX(id) FROM users));

-- 2. Doctors (6)
INSERT INTO doctors (id, user_id, specialization, qualifications, experience_years, consultation_fee, rating, bio, timings, is_available) VALUES
(1, 3, 'Cardiologist', 'MBBS, MD (Cardiology), DM', 14, 800.00, 4.90, 'Senior Interventional Cardiologist specializing in preventive cardiology, hypertension, and heart failure management.', '{"workingDays":["MON","TUE","WED","THU","FRI","SAT"],"weeklyOff":["SUN"],"startTime":"09:00","endTime":"17:00","slotMinutes":30}', TRUE),
(2, 4, 'Dermatologist', 'MBBS, MD (Dermatology)', 9, 600.00, 4.70, 'Clinical and cosmetic dermatologist treating eczema, acne, skin allergies, and hair disorders.', '{"workingDays":["MON","TUE","WED","THU","FRI","SAT"],"weeklyOff":["SUN"],"startTime":"10:00","endTime":"18:00","slotMinutes":30}', TRUE),
(3, 5, 'Pediatrician', 'MBBS, MD (Pediatrics)', 12, 700.00, 4.80, 'Child health specialist focused on pediatric nutrition, immunizations, and adolescent care.', '{"workingDays":["MON","TUE","WED","THU","FRI","SAT"],"weeklyOff":["SUN"],"startTime":"09:00","endTime":"17:00","slotMinutes":30}', TRUE),
(4, 6, 'Orthopedic', 'MBBS, MS (Orthopedics)', 11, 900.00, 4.60, 'Joint replacement and sports injury specialist with expertise in arthroscopy and spine care.', '{"workingDays":["MON","TUE","WED","THU","FRI","SAT"],"weeklyOff":["SUN"],"startTime":"10:00","endTime":"18:00","slotMinutes":30}', TRUE),
(5, 7, 'General Physician', 'MBBS, DNB (General Medicine)', 7, 500.00, 4.80, 'Primary care physician for fever, viral infections, diabetes, thyroid, and preventive health checkups.', '{"workingDays":["MON","TUE","WED","THU","FRI","SAT"],"weeklyOff":["SUN"],"startTime":"09:00","endTime":"17:00","slotMinutes":30}', TRUE),
(6, 8, 'Neurologist', 'MBBS, DM (Neurology)', 15, 1000.00, 4.90, 'Consultant Neurologist treating migraines, epilepsy, stroke recovery, and peripheral neuropathy.', '{"workingDays":["MON","TUE","WED","THU","FRI","SAT"],"weeklyOff":["SUN"],"startTime":"10:00","endTime":"18:00","slotMinutes":30}', TRUE);

SELECT setval('doctors_id_seq', (SELECT MAX(id) FROM doctors));

-- 3. Patients (5)
INSERT INTO patients (id, user_id, age, gender, blood_group, address, allergies, emergency_contact) VALUES
(1, 9, 28, 'Female', 'B+', '14 MG Road, Bengaluru', 'Penicillin', '9876599001'),
(2, 10, 34, 'Male', 'O+', '22 Indiranagar, Bengaluru', 'None', '9876599002'),
(3, 11, 42, 'Male', 'A+', '8 Koramangala, Bengaluru', 'Sulfa drugs', '9876599003'),
(4, 12, 25, 'Female', 'AB+', '55 Jubilee Hills, Hyderabad', 'Dust mites', '9876599004'),
(5, 13, 51, 'Male', 'O-', '19 Bandra West, Mumbai', 'Aspirin', '9876599005');

SELECT setval('patients_id_seq', (SELECT MAX(id) FROM patients));

-- 4. Medicines (16)
INSERT INTO medicines (id, name, category, description, price, stock, expiry_date, is_active) VALUES
(1, 'Paracetamol 650mg', 'Analgesic', 'Fever & mild pain relief', 32.00, 120, CURRENT_DATE + INTERVAL '2 years', TRUE),
(2, 'Cetirizine 10mg', 'Antihistamine', 'Allergy & cold relief', 18.00, 45, CURRENT_DATE + INTERVAL '1 year', TRUE),
(3, 'Azithromycin 250mg', 'Antibiotic', 'Macrolide antibiotic (Out of stock demo)', 145.00, 0, CURRENT_DATE + INTERVAL '1 year', TRUE),
(4, 'Vitamin C 500mg', 'Supplement', 'Immunity chewable tablets (Low stock demo)', 85.00, 8, CURRENT_DATE + INTERVAL '1 year', TRUE),
(5, 'Omeprazole 20mg', 'Gastro', 'Acidity & GERD capsule', 55.00, 60, CURRENT_DATE + INTERVAL '2 years', TRUE),
(6, 'Amoxicillin 500mg', 'Antibiotic', 'Broad-spectrum antibiotic', 110.00, 34, CURRENT_DATE + INTERVAL '1 year', TRUE),
(7, 'Metformin 500mg', 'Diabetes', 'Blood sugar control', 48.00, 90, CURRENT_DATE + INTERVAL '2 years', TRUE),
(8, 'Atorvastatin 10mg', 'Cardiac', 'Cholesterol management', 95.00, 50, CURRENT_DATE + INTERVAL '2 years', TRUE),
(9, 'Amlodipine 5mg', 'Cardiac', 'Blood pressure regulation', 62.00, 75, CURRENT_DATE + INTERVAL '1 year', TRUE),
(10, 'Ibuprofen 400mg', 'Analgesic', 'Anti-inflammatory pain reliever', 40.00, 80, CURRENT_DATE + INTERVAL '2 years', TRUE),
(11, 'Pantoprazole 40mg', 'Gastro', 'Proton pump inhibitor', 78.00, 64, CURRENT_DATE + INTERVAL '1 year', TRUE),
(12, 'Montelukast 10mg', 'Respiratory', 'Asthma & allergic rhinitis', 130.00, 28, CURRENT_DATE + INTERVAL '1 year', TRUE),
(13, 'Dolo 650mg', 'Analgesic', 'Antipyretic tablet', 30.00, 150, CURRENT_DATE + INTERVAL '2 years', TRUE),
(14, 'Calcium + Vitamin D3', 'Supplement', 'Bone strength supplement', 160.00, 7, CURRENT_DATE + INTERVAL '1 year', TRUE),
(15, 'Ecosprin 75mg', 'Cardiac', 'Low-dose antiplatelet', 22.00, 110, CURRENT_DATE + INTERVAL '2 years', TRUE),
(16, 'Old Cough Syrup 100ml', 'Respiratory', 'Expired batch warning sample', 90.00, 12, CURRENT_DATE - INTERVAL '15 days', TRUE);

SELECT setval('medicines_id_seq', (SELECT MAX(id) FROM medicines));

-- 5. Lab Tests (7)
INSERT INTO lab_tests (id, name, description, price, turnaround_hours) VALUES
(1, 'Complete Blood Count (CBC)', 'Hemoglobin, WBC, RBC, Platelets count', 450.00, 6),
(2, 'Lipid Profile', 'Total cholesterol, HDL, LDL, Triglycerides', 850.00, 12),
(3, 'HbA1c (Glycated Hemoglobin)', '3-month average blood glucose', 600.00, 8),
(4, 'Liver Function Test (LFT)', 'Bilirubin, SGOT, SGPT, Alkaline Phosphatase', 750.00, 12),
(5, 'Thyroid Profile (T3, T4, TSH)', 'Complete thyroid hormone panel', 700.00, 12),
(6, 'Vitamin D (25-OH)', 'Serum 25-hydroxy vitamin D test', 1200.00, 24),
(7, 'Kidney Function Test (KFT)', 'Creatinine, Urea, Uric acid, Electrolytes', 800.00, 12);

SELECT setval('lab_tests_id_seq', (SELECT MAX(id) FROM lab_tests));

-- 6. Appointments (14)
INSERT INTO appointments (id, patient_id, doctor_id, appointment_date, slot_time, reason, status) VALUES
(1, 1, 1, CURRENT_DATE - INTERVAL '5 days', '10:00', 'Chest tightness & BP review', 'COMPLETED'),
(2, 1, 5, CURRENT_DATE - INTERVAL '3 days', '11:30', 'Fever & seasonal cold', 'COMPLETED'),
(3, 2, 2, CURRENT_DATE - INTERVAL '4 days', '14:00', 'Skin allergy rash', 'COMPLETED'),
(4, 3, 4, CURRENT_DATE - INTERVAL '2 days', '10:30', 'Right knee pain', 'COMPLETED'),
(5, 4, 3, CURRENT_DATE - INTERVAL '1 day', '15:00', 'Pediatric wellness follow-up', 'CANCELLED'),
(6, 5, 6, CURRENT_DATE - INTERVAL '1 day', '16:00', 'Recurring migraine headaches', 'COMPLETED'),
(7, 2, 1, CURRENT_DATE, '10:00', 'Annual cardiac checkup', 'CONFIRMED'),
(8, 3, 1, CURRENT_DATE, '10:30', 'Blood pressure monitoring', 'CONFIRMED'),
(9, 4, 1, CURRENT_DATE, '11:00', 'Palpitations & fatigue', 'CONFIRMED'),
(10, 5, 1, CURRENT_DATE, '11:30', 'ECG & lipid review', 'CONFIRMED'),
(11, 1, 5, CURRENT_DATE, '14:00', 'Follow-up consultation', 'CONFIRMED'),
(12, 2, 4, CURRENT_DATE, '15:30', 'Lower back stiffness', 'NO_SHOW'),
(13, 1, 1, CURRENT_DATE + INTERVAL '2 days', '11:00', 'Cardiology follow-up & echo review', 'CONFIRMED'),
(14, 3, 6, CURRENT_DATE + INTERVAL '2 days', '12:00', 'Neuropathy consultation', 'CONFIRMED');

SELECT setval('appointments_id_seq', (SELECT MAX(id) FROM appointments));

-- 7. Prescriptions (4)
INSERT INTO prescriptions (id, appointment_id, doctor_id, patient_id, notes) VALUES
(1, 1, 1, 1, 'Monitor blood pressure daily. Reduce salt intake and walk 30 mins daily.'),
(2, 2, 5, 1, 'Drink warm fluids, take rest, review if fever persists beyond 3 days.'),
(3, 3, 2, 2, 'Avoid harsh soaps; apply prescribed moisturizer twice daily.'),
(4, 4, 4, 3, 'Apply warm compress; avoid heavy lifting for 2 weeks.');

SELECT setval('prescriptions_id_seq', (SELECT MAX(id) FROM prescriptions));

INSERT INTO prescription_items (prescription_id, medicine_id, dose, frequency, duration, quantity, is_deleted) VALUES
(1, 8, '1 tab', 'Once at night', '30 days', 30, FALSE),
(1, 9, '1 tab', 'Once daily morning', '30 days', 30, FALSE),
(1, 15, '1 tab', 'After lunch', '30 days', 30, FALSE),
(2, 1, '1 tab', 'Twice daily after food', '5 days', 10, FALSE),
(2, 2, '1 tab', 'Once at night', '5 days', 5, FALSE),
(2, 4, '1 tab', 'Once daily', '10 days', 10, FALSE),
(3, 2, '1 tab', 'At bedtime', '7 days', 7, FALSE),
(3, 12, '1 tab', 'Once daily', '7 days', 7, FALSE),
(4, 10, '1 tab', 'Twice daily after meals', '5 days', 10, FALSE),
(4, 11, '1 tab', 'Before breakfast', '5 days', 5, FALSE),
(4, 14, '1 tab', 'Once daily', '15 days', 15, FALSE);

-- 8. Pharmacy Orders (3)
INSERT INTO orders (id, patient_id, prescription_id, total_amount, status) VALUES
(1, 1, 1, 1570.00, 'DELIVERED'),
(2, 1, NULL, 124.00, 'PENDING'),
(3, 2, NULL, 357.00, 'DELIVERED');

SELECT setval('orders_id_seq', (SELECT MAX(id) FROM orders));

INSERT INTO order_items (order_id, medicine_id, qty, price) VALUES
(1, 8, 10, 95.00),
(1, 9, 10, 62.00),
(2, 1, 2, 32.00),
(2, 13, 2, 30.00),
(3, 5, 3, 55.00),
(3, 7, 4, 48.00);

-- 9. Lab Bookings (4)
INSERT INTO lab_bookings (id, patient_id, lab_test_id, doctor_id, appointment_id, booking_date, status, report_url, report_summary) VALUES
(1, 1, 2, 1, 1, CURRENT_DATE - INTERVAL '4 days', 'REPORT_READY', '/api/lab-bookings/1/report', 'Total Cholesterol: 178 mg/dL (Normal), LDL: 102 mg/dL, HDL: 52 mg/dL, Triglycerides: 120 mg/dL.'),
(2, 1, 1, 5, 2, CURRENT_DATE - INTERVAL '2 days', 'SAMPLE_COLLECTED', NULL, NULL),
(3, 1, 5, NULL, NULL, CURRENT_DATE, 'BOOKED', NULL, NULL),
(4, 5, 3, 6, 6, CURRENT_DATE - INTERVAL '1 day', 'REPORT_READY', '/api/lab-bookings/4/report', 'HbA1c: 5.9% (Pre-diabetic borderline). Recommended lifestyle modification.');

SELECT setval('lab_bookings_id_seq', (SELECT MAX(id) FROM lab_bookings));

-- 10. Reviews (5)
INSERT INTO reviews (doctor_id, patient_id, appointment_id, rating, comment) VALUES
(1, 1, 1, 5, 'Dr. Rao explained my ECG and blood pressure plan very clearly. Highly recommended!'),
(5, 1, 2, 5, 'Very attentive and kind. Fever resolved in 2 days.'),
(2, 2, 3, 5, 'Quick diagnosis and effective prescription for my skin allergy.'),
(4, 3, 4, 4, 'Detailed orthopedic evaluation and helpful physiotherapy guidance.'),
(6, 5, 6, 5, 'Thorough neurological checkup and migraine prevention plan.');
