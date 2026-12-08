package com.medicare.api.config;

import com.medicare.api.entity.*;
import com.medicare.api.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {
    private static final String TIMINGS_MON_SAT =
            "{\"workingDays\":[\"MON\",\"TUE\",\"WED\",\"THU\",\"FRI\",\"SAT\"],\"weeklyOff\":[\"SUN\"],\"startTime\":\"09:00\",\"endTime\":\"17:00\",\"slotMinutes\":30}";
    private static final String TIMINGS_MORNING_EVENING =
            "{\"workingDays\":[\"MON\",\"TUE\",\"WED\",\"THU\",\"FRI\",\"SAT\"],\"weeklyOff\":[\"SUN\"],\"startTime\":\"10:00\",\"endTime\":\"18:00\",\"slotMinutes\":30}";

    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final MedicineRepository medicineRepository;
    private final AppointmentRepository appointmentRepository;
    private final PrescriptionRepository prescriptionRepository;
    private final PharmacyOrderRepository orderRepository;
    private final LabTestRepository labTestRepository;
    private final LabBookingRepository labBookingRepository;
    private final ReviewRepository reviewRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository,
                      DoctorRepository doctorRepository,
                      PatientRepository patientRepository,
                      MedicineRepository medicineRepository,
                      AppointmentRepository appointmentRepository,
                      PrescriptionRepository prescriptionRepository,
                      PharmacyOrderRepository orderRepository,
                      LabTestRepository labTestRepository,
                      LabBookingRepository labBookingRepository,
                      ReviewRepository reviewRepository,
                      PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
        this.medicineRepository = medicineRepository;
        this.appointmentRepository = appointmentRepository;
        this.prescriptionRepository = prescriptionRepository;
        this.orderRepository = orderRepository;
        this.labTestRepository = labTestRepository;
        this.labBookingRepository = labBookingRepository;
        this.reviewRepository = reviewRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return;
        }

        // 1. Admin & Pharmacist
        createUser("Hospital Admin", "admin@medicare.in", "admin123", "9876500001", Role.ADMIN);
        createUser("Rohan Verma (Pharmacist)", "pharma@medicare.in", "pharma123", "9876500002", Role.PHARMACIST);

        // 2. Doctors (6)
        Doctor drRao = createDoctor("Dr. Ananya Rao", "dr.rao@medicare.in", "doctor123", "9876510001",
                "Cardiologist", "MBBS, MD (Cardiology), DM", 14, BigDecimal.valueOf(800), BigDecimal.valueOf(4.90),
                "Senior Interventional Cardiologist specializing in preventive cardiology, hypertension, and heart failure management.",
                TIMINGS_MON_SAT);
        Doctor drKhan = createDoctor("Dr. Vikram Khan", "dr.khan@medicare.in", "doctor123", "9876510002",
                "Dermatologist", "MBBS, MD (Dermatology)", 9, BigDecimal.valueOf(600), BigDecimal.valueOf(4.70),
                "Clinical and cosmetic dermatologist treating eczema, acne, skin allergies, and hair disorders.",
                TIMINGS_MORNING_EVENING);
        Doctor drIyer = createDoctor("Dr. Meera Iyer", "dr.iyer@medicare.in", "doctor123", "9876510003",
                "Pediatrician", "MBBS, MD (Pediatrics)", 12, BigDecimal.valueOf(700), BigDecimal.valueOf(4.80),
                "Child health specialist focused on pediatric nutrition, immunizations, and adolescent care.",
                TIMINGS_MON_SAT);
        Doctor drNair = createDoctor("Dr. Arjun Nair", "dr.nair@medicare.in", "doctor123", "9876510004",
                "Orthopedic", "MBBS, MS (Orthopedics)", 11, BigDecimal.valueOf(900), BigDecimal.valueOf(4.60),
                "Joint replacement and sports injury specialist with expertise in arthroscopy and spine care.",
                TIMINGS_MORNING_EVENING);
        Doctor drShah = createDoctor("Dr. Kavya Shah", "dr.shah@medicare.in", "doctor123", "9876510005",
                "General Physician", "MBBS, DNB (General Medicine)", 7, BigDecimal.valueOf(500), BigDecimal.valueOf(4.80),
                "Primary care physician for fever, viral infections, diabetes, thyroid, and preventive health checkups.",
                TIMINGS_MON_SAT);
        Doctor drDas = createDoctor("Dr. Rohit Das", "dr.das@medicare.in", "doctor123", "9876510006",
                "Neurologist", "MBBS, DM (Neurology)", 15, BigDecimal.valueOf(1000), BigDecimal.valueOf(4.90),
                "Consultant Neurologist treating migraines, epilepsy, stroke recovery, and peripheral neuropathy.",
                TIMINGS_MORNING_EVENING);

        // 3. Patients (5)
        Patient priya = createPatient("Priya Patel", "priya@medicare.in", "patient123", "9876520001",
                28, "Female", "B+", "14 MG Road, Bengaluru", "Penicillin", "9876599001");
        Patient aarav = createPatient("Aarav Sharma", "aarav@medicare.in", "patient123", "9876520002",
                34, "Male", "O+", "22 Indiranagar, Bengaluru", "None", "9876599002");
        Patient rohan = createPatient("Rohan Mehta", "rohan@medicare.in", "patient123", "9876520003",
                42, "Male", "A+", "8 Koramangala, Bengaluru", "Sulfa drugs", "9876599003");
        Patient sneha = createPatient("Sneha Reddy", "sneha@medicare.in", "patient123", "9876520004",
                25, "Female", "AB+", "55 Jubilee Hills, Hyderabad", "Dust mites", "9876599004");
        Patient kabir = createPatient("Kabir Joshi", "kabir@medicare.in", "patient123", "9876520005",
                51, "Male", "O-", "19 Bandra West, Mumbai", "Aspirin", "9876599005");

        // 4. Medicines (16)
        LocalDate nextYear = LocalDate.now().plusYears(1);
        LocalDate twoYears = LocalDate.now().plusYears(2);
        Medicine paracetamol = createMed("Paracetamol 650mg", "Analgesic", "Fever & mild pain relief", BigDecimal.valueOf(32), 120, twoYears);
        Medicine cetirizine = createMed("Cetirizine 10mg", "Antihistamine", "Allergy & cold relief", BigDecimal.valueOf(18), 45, nextYear);
        Medicine azithromycin = createMed("Azithromycin 250mg", "Antibiotic", "Macrolide antibiotic (Out of stock demo)", BigDecimal.valueOf(145), 0, nextYear);
        Medicine vitaminC = createMed("Vitamin C 500mg", "Supplement", "Immunity chewable tablets (Low stock demo)", BigDecimal.valueOf(85), 8, nextYear);
        Medicine omeprazole = createMed("Omeprazole 20mg", "Gastro", "Acidity & GERD capsule", BigDecimal.valueOf(55), 60, twoYears);
        Medicine amoxicillin = createMed("Amoxicillin 500mg", "Antibiotic", "Broad-spectrum antibiotic", BigDecimal.valueOf(110), 34, nextYear);
        Medicine metformin = createMed("Metformin 500mg", "Diabetes", "Blood sugar control", BigDecimal.valueOf(48), 90, twoYears);
        Medicine atorvastatin = createMed("Atorvastatin 10mg", "Cardiac", "Cholesterol management", BigDecimal.valueOf(95), 50, twoYears);
        Medicine amlodipine = createMed("Amlodipine 5mg", "Cardiac", "Blood pressure regulation", BigDecimal.valueOf(62), 75, nextYear);
        Medicine ibuprofen = createMed("Ibuprofen 400mg", "Analgesic", "Anti-inflammatory pain reliever", BigDecimal.valueOf(40), 80, twoYears);
        Medicine pantoprazole = createMed("Pantoprazole 40mg", "Gastro", "Proton pump inhibitor", BigDecimal.valueOf(78), 64, nextYear);
        Medicine montelukast = createMed("Montelukast 10mg", "Respiratory", "Asthma & allergic rhinitis", BigDecimal.valueOf(130), 28, nextYear);
        Medicine dolo = createMed("Dolo 650mg", "Analgesic", "Antipyretic tablet", BigDecimal.valueOf(30), 150, twoYears);
        Medicine calciumD3 = createMed("Calcium + Vitamin D3", "Supplement", "Bone strength supplement", BigDecimal.valueOf(160), 7, nextYear);
        Medicine aspirin75 = createMed("Ecosprin 75mg", "Cardiac", "Low-dose antiplatelet", BigDecimal.valueOf(22), 110, twoYears);
        createMed("Old Cough Syrup 100ml", "Respiratory", "Expired batch warning sample", BigDecimal.valueOf(90), 12, LocalDate.now().minusDays(15));

        // 5. Lab Tests (7)
        LabTest cbc = createLabTest("Complete Blood Count (CBC)", "Hemoglobin, WBC, RBC, Platelets count", BigDecimal.valueOf(450), 6);
        LabTest lipid = createLabTest("Lipid Profile", "Total cholesterol, HDL, LDL, Triglycerides", BigDecimal.valueOf(850), 12);
        LabTest hba1c = createLabTest("HbA1c (Glycated Hemoglobin)", "3-month average blood glucose", BigDecimal.valueOf(600), 8);
        LabTest lft = createLabTest("Liver Function Test (LFT)", "Bilirubin, SGOT, SGPT, Alkaline Phosphatase", BigDecimal.valueOf(750), 12);
        LabTest thyroid = createLabTest("Thyroid Profile (T3, T4, TSH)", "Complete thyroid hormone panel", BigDecimal.valueOf(700), 12);
        LabTest vitD = createLabTest("Vitamin D (25-OH)", "Serum 25-hydroxy vitamin D test", BigDecimal.valueOf(1200), 24);
        createLabTest("Kidney Function Test (KFT)", "Creatinine, Urea, Uric acid, Electrolytes", BigDecimal.valueOf(800), 12);

        // 6. Appointments (14 across past 6 days, today, tomorrow)
        LocalDate today = LocalDate.now();
        // Ensure today appointments use valid weekday/Saturday if today is Sunday? Even on Sunday, seed data is fine as pre-booked, and we also seed tomorrow!
        Appointment a1 = createAppt(priya, drRao, today.minusDays(5), LocalTime.of(10, 0), "Chest tightness & BP review", AppointmentStatus.COMPLETED);
        Appointment a2 = createAppt(priya, drShah, today.minusDays(3), LocalTime.of(11, 30), "Fever & seasonal cold", AppointmentStatus.COMPLETED);
        Appointment a3 = createAppt(aarav, drKhan, today.minusDays(4), LocalTime.of(14, 0), "Skin allergy rash", AppointmentStatus.COMPLETED);
        Appointment a4 = createAppt(rohan, drNair, today.minusDays(2), LocalTime.of(10, 30), "Right knee pain", AppointmentStatus.COMPLETED);
        Appointment a5 = createAppt(sneha, drIyer, today.minusDays(1), LocalTime.of(15, 0), "Pediatric wellness follow-up", AppointmentStatus.CANCELLED);
        Appointment a6 = createAppt(kabir, drDas, today.minusDays(1), LocalTime.of(16, 0), "Recurring migraine headaches", AppointmentStatus.COMPLETED);

        // Today's queue for Dr. Rao and others
        createAppt(aarav, drRao, today, LocalTime.of(10, 0), "Annual cardiac checkup", AppointmentStatus.CONFIRMED);
        createAppt(rohan, drRao, today, LocalTime.of(10, 30), "Blood pressure monitoring", AppointmentStatus.CONFIRMED);
        createAppt(sneha, drRao, today, LocalTime.of(11, 0), "Palpitations & fatigue", AppointmentStatus.CONFIRMED);
        createAppt(kabir, drRao, today, LocalTime.of(11, 30), "ECG & lipid review", AppointmentStatus.CONFIRMED);
        createAppt(priya, drShah, today, LocalTime.of(14, 0), "Follow-up consultation", AppointmentStatus.CONFIRMED);
        createAppt(aarav, drNair, today, LocalTime.of(15, 30), "Lower back stiffness", AppointmentStatus.NO_SHOW);

        // Future appointments (next non-Sunday)
        LocalDate futureDay = today.plusDays(1);
        if (futureDay.getDayOfWeek().name().equals("SUNDAY")) {
            futureDay = futureDay.plusDays(1);
        }
        createAppt(priya, drRao, futureDay, LocalTime.of(11, 0), "Cardiology follow-up & echo review", AppointmentStatus.CONFIRMED);
        createAppt(rohan, drDas, futureDay, LocalTime.of(12, 0), "Neuropathy consultation", AppointmentStatus.CONFIRMED);

        // 7. Prescriptions (4 linked to Completed appointments)
        Prescription rx1 = createRx(a1, "Monitor blood pressure daily. Reduce salt intake and walk 30 mins daily.",
                List.of(
                        new RxItemSeed(atorvastatin, "1 tab", "Once at night", "30 days", 30),
                        new RxItemSeed(amlodipine, "1 tab", "Once daily morning", "30 days", 30),
                        new RxItemSeed(aspirin75, "1 tab", "After lunch", "30 days", 30)
                ));
        createRx(a2, "Drink warm fluids, take rest, review if fever persists beyond 3 days.",
                List.of(
                        new RxItemSeed(paracetamol, "1 tab", "Twice daily after food", "5 days", 10),
                        new RxItemSeed(cetirizine, "1 tab", "Once at night", "5 days", 5),
                        new RxItemSeed(vitaminC, "1 tab", "Once daily", "10 days", 10)
                ));
        createRx(a3, "Avoid harsh soaps; apply prescribed moisturizer twice daily.",
                List.of(
                        new RxItemSeed(cetirizine, "1 tab", "At bedtime", "7 days", 7),
                        new RxItemSeed(montelukast, "1 tab", "Once daily", "7 days", 7)
                ));
        createRx(a4, "Apply warm compress; avoid heavy lifting for 2 weeks.",
                List.of(
                        new RxItemSeed(ibuprofen, "1 tab", "Twice daily after meals", "5 days", 10),
                        new RxItemSeed(pantoprazole, "1 tab", "Before breakfast", "5 days", 5),
                        new RxItemSeed(calciumD3, "1 tab", "Once daily", "15 days", 15)
                ));

        // 8. Pharmacy Orders (3)
        createOrder(priya, rx1, OrderStatus.DELIVERED, List.of(
                new OrderItemSeed(atorvastatin, 10),
                new OrderItemSeed(amlodipine, 10)
        ));
        createOrder(priya, null, OrderStatus.PENDING, List.of(
                new OrderItemSeed(paracetamol, 2),
                new OrderItemSeed(dolo, 2)
        ));
        createOrder(aarav, null, OrderStatus.DELIVERED, List.of(
                new OrderItemSeed(omeprazole, 3),
                new OrderItemSeed(metformin, 4)
        ));

        // 9. Lab Bookings (4)
        createLabBooking(priya, lipid, drRao, a1, today.minusDays(4), LabBookingStatus.REPORT_READY,
                "/api/lab-bookings/1/report", "Total Cholesterol: 178 mg/dL (Normal), LDL: 102 mg/dL, HDL: 52 mg/dL, Triglycerides: 120 mg/dL.");
        createLabBooking(priya, cbc, drShah, a2, today.minusDays(2), LabBookingStatus.SAMPLE_COLLECTED, null, null);
        createLabBooking(priya, thyroid, null, null, today, LabBookingStatus.BOOKED, null, null);
        createLabBooking(kabir, hba1c, drDas, a6, today.minusDays(1), LabBookingStatus.REPORT_READY,
                "/api/lab-bookings/4/report", "HbA1c: 5.9% (Pre-diabetic borderline). Recommended lifestyle modification.");

        // 10. Reviews (seeded on completed visits + extra feedback)
        createReview(drRao, priya, a1, 5, "Dr. Rao explained my ECG and blood pressure plan very clearly. Highly recommended!");
        createReview(drShah, priya, a2, 5, "Very attentive and kind. Fever resolved in 2 days.");
        createReview(drKhan, aarav, a3, 5, "Quick diagnosis and effective prescription for my skin allergy.");
        createReview(drNair, rohan, a4, 4, "Detailed orthopedic evaluation and helpful physiotherapy guidance.");
        createReview(drDas, kabir, a6, 5, "Thorough neurological checkup and migraine prevention plan.");
    }

    private User createUser(String name, String email, String rawPass, String phone, Role role) {
        User u = new User();
        u.setName(name);
        u.setEmail(email);
        u.setPasswordHash(passwordEncoder.encode(rawPass));
        u.setPhone(phone);
        u.setRole(role);
        u.setIsActive(true);
        return userRepository.save(u);
    }

    private Doctor createDoctor(String name, String email, String rawPass, String phone,
                                String spec, String qual, int exp, BigDecimal fee, BigDecimal rating,
                                String bio, String timings) {
        User u = createUser(name, email, rawPass, phone, Role.DOCTOR);
        Doctor d = new Doctor();
        d.setUser(u);
        d.setSpecialization(spec);
        d.setQualifications(qual);
        d.setExperienceYears(exp);
        d.setConsultationFee(fee);
        d.setRating(rating);
        d.setBio(bio);
        d.setTimings(timings);
        d.setIsAvailable(true);
        return doctorRepository.save(d);
    }

    private Patient createPatient(String name, String email, String rawPass, String phone,
                                  int age, String gender, String blood, String address, String allergies, String emergency) {
        User u = createUser(name, email, rawPass, phone, Role.PATIENT);
        Patient p = new Patient();
        p.setUser(u);
        p.setAge(age);
        p.setGender(gender);
        p.setBloodGroup(blood);
        p.setAddress(address);
        p.setAllergies(allergies);
        p.setEmergencyContact(emergency);
        return patientRepository.save(p);
    }

    private Medicine createMed(String name, String cat, String desc, BigDecimal price, int stock, LocalDate expiry) {
        Medicine m = new Medicine();
        m.setName(name);
        m.setCategory(cat);
        m.setDescription(desc);
        m.setPrice(price);
        m.setStock(stock);
        m.setExpiryDate(expiry);
        m.setIsActive(true);
        return medicineRepository.save(m);
    }

    private LabTest createLabTest(String name, String desc, BigDecimal price, int hours) {
        LabTest t = new LabTest();
        t.setName(name);
        t.setDescription(desc);
        t.setPrice(price);
        t.setTurnaroundHours(hours);
        return labTestRepository.save(t);
    }

    private Appointment createAppt(Patient p, Doctor d, LocalDate date, LocalTime time, String reason, AppointmentStatus status) {
        Appointment a = new Appointment();
        a.setPatient(p);
        a.setDoctor(d);
        a.setAppointmentDate(date);
        a.setSlotTime(time);
        a.setReason(reason);
        a.setStatus(status);
        return appointmentRepository.save(a);
    }

    private record RxItemSeed(Medicine med, String dose, String freq, String dur, int qty) {}

    private Prescription createRx(Appointment appt, String notes, List<RxItemSeed> items) {
        Prescription rx = new Prescription();
        rx.setAppointment(appt);
        rx.setDoctor(appt.getDoctor());
        rx.setPatient(appt.getPatient());
        rx.setNotes(notes);
        for (RxItemSeed s : items) {
            PrescriptionItem pi = new PrescriptionItem();
            pi.setPrescription(rx);
            pi.setMedicine(s.med());
            pi.setDose(s.dose());
            pi.setFrequency(s.freq());
            pi.setDuration(s.dur());
            pi.setQuantity(s.qty());
            pi.setIsDeleted(false);
            rx.getItems().add(pi);
        }
        return prescriptionRepository.save(rx);
    }

    private record OrderItemSeed(Medicine med, int qty) {}

    private PharmacyOrder createOrder(Patient p, Prescription rx, OrderStatus status, List<OrderItemSeed> items) {
        PharmacyOrder order = new PharmacyOrder();
        order.setPatient(p);
        order.setPrescription(rx);
        order.setStatus(status);
        BigDecimal total = BigDecimal.ZERO;
        for (OrderItemSeed s : items) {
            OrderItem oi = new OrderItem();
            oi.setOrder(order);
            oi.setMedicine(s.med());
            oi.setQty(s.qty());
            oi.setPrice(s.med().getPrice());
            order.getItems().add(oi);
            total = total.add(s.med().getPrice().multiply(BigDecimal.valueOf(s.qty())));
        }
        order.setTotalAmount(total);
        return orderRepository.save(order);
    }

    private LabBooking createLabBooking(Patient p, LabTest test, Doctor doc, Appointment appt,
                                        LocalDate date, LabBookingStatus status, String url, String summary) {
        LabBooking b = new LabBooking();
        b.setPatient(p);
        b.setLabTest(test);
        b.setDoctor(doc);
        b.setAppointment(appt);
        b.setBookingDate(date);
        b.setStatus(status);
        b.setReportUrl(url);
        b.setReportSummary(summary);
        return labBookingRepository.save(b);
    }

    private void createReview(Doctor d, Patient p, Appointment a, int rating, String comment) {
        Review r = new Review();
        r.setDoctor(d);
        r.setPatient(p);
        r.setAppointment(a);
        r.setRating(rating);
        r.setComment(comment);
        reviewRepository.save(r);
    }
}
