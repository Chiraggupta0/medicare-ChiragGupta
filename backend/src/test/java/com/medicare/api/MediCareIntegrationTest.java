package com.medicare.api;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.medicare.api.entity.Appointment;
import com.medicare.api.entity.Doctor;
import com.medicare.api.entity.Medicine;
import com.medicare.api.repository.AppointmentRepository;
import com.medicare.api.repository.DoctorRepository;
import com.medicare.api.repository.MedicineRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.DayOfWeek;
import java.time.LocalDate;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class MediCareIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private MedicineRepository medicineRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    private String login(String email, String password) throws Exception {
        String body = objectMapper.writeValueAsString(
                java.util.Map.of("email", email, "password", password));
        MvcResult res = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andReturn();
        JsonNode node = objectMapper.readTree(res.getResponse().getContentAsString());
        return node.get("token").asText();
    }

    private LocalDate nextWorkingDay() {
        LocalDate d = LocalDate.now().plusDays(2);
        while (d.getDayOfWeek() == DayOfWeek.SUNDAY) {
            d = d.plusDays(1);
        }
        return d;
    }

    private LocalDate nextSunday() {
        LocalDate d = LocalDate.now().plusDays(1);
        while (d.getDayOfWeek() != DayOfWeek.SUNDAY) {
            d = d.plusDays(1);
        }
        return d;
    }

    @Test
    void rbacAndUnauthenticatedChecks() throws Exception {
        mockMvc.perform(get("/api/doctors"))
                .andExpect(status().isUnauthorized());

        String patientToken = login("priya@medicare.in", "patient123");
        mockMvc.perform(get("/api/dashboard/admin")
                        .header("Authorization", "Bearer " + patientToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/appointments/queue")
                        .header("Authorization", "Bearer " + patientToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void doctorSearchBySymptomAndPagination() throws Exception {
        String patientToken = login("priya@medicare.in", "patient123");

        mockMvc.perform(get("/api/doctors?q=fever&page=0&size=10")
                        .header("Authorization", "Bearer " + patientToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(greaterThanOrEqualTo(1))))
                .andExpect(jsonPath("$.content[0].specialization").value("General Physician"));
    }

    @Test
    void appointmentBookingPreventsDoubleBookingPastAndWeeklyOff() throws Exception {
        String priyaToken = login("priya@medicare.in", "patient123");
        String aaravToken = login("aarav@medicare.in", "patient123");

        Doctor drRao = doctorRepository.findAll().stream()
                .filter(d -> d.getUser().getEmail().equals("dr.rao@medicare.in"))
                .findFirst().orElseThrow();
        Doctor drKhan = doctorRepository.findAll().stream()
                .filter(d -> d.getUser().getEmail().equals("dr.khan@medicare.in"))
                .findFirst().orElseThrow();

        LocalDate workDay = nextWorkingDay();

        // R2: Past date fails with 400
        mockMvc.perform(post("/api/appointments")
                        .header("Authorization", "Bearer " + priyaToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"doctorId": %d, "appointmentDate": "%s", "slotTime": "10:00", "reason": "Checkup"}
                                """.formatted(drRao.getId(), LocalDate.now().minusDays(1))))
                .andExpect(status().isBadRequest());

        // R2: Weekly off (Sunday) fails with 400
        mockMvc.perform(post("/api/appointments")
                        .header("Authorization", "Bearer " + priyaToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"doctorId": %d, "appointmentDate": "%s", "slotTime": "10:00", "reason": "Checkup"}
                                """.formatted(drRao.getId(), nextSunday())))
                .andExpect(status().isBadRequest());

        // Valid booking succeeds
        mockMvc.perform(post("/api/appointments")
                        .header("Authorization", "Bearer " + priyaToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"doctorId": %d, "appointmentDate": "%s", "slotTime": "10:00", "reason": "BP Check"}
                                """.formatted(drRao.getId(), workDay)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("CONFIRMED"));

        // R1: Second patient booking same doctor+date+slot returns 409 Conflict
        mockMvc.perform(post("/api/appointments")
                        .header("Authorization", "Bearer " + aaravToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"doctorId": %d, "appointmentDate": "%s", "slotTime": "10:00", "reason": "Another check"}
                                """.formatted(drRao.getId(), workDay)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Slot already booked"));

        // R3: Same patient booking another doctor at exact same time returns 409 Conflict
        mockMvc.perform(post("/api/appointments")
                        .header("Authorization", "Bearer " + priyaToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"doctorId": %d, "appointmentDate": "%s", "slotTime": "10:00", "reason": "Skin check"}
                                """.formatted(drKhan.getId(), workDay)))
                .andExpect(status().isConflict());
    }

    @Test
    void pharmacyOrderDecrementsStockAndBlocksOutOfStockOrExpired() throws Exception {
        String priyaToken = login("priya@medicare.in", "patient123");

        Medicine paracetamol = medicineRepository.findAll().stream()
                .filter(m -> m.getName().contains("Paracetamol"))
                .findFirst().orElseThrow();
        int initialStock = paracetamol.getStock();

        Medicine outOfStockMed = medicineRepository.findAll().stream()
                .filter(m -> m.getStock() == 0)
                .findFirst().orElseThrow();

        Medicine lowStockMed = medicineRepository.findAll().stream()
                .filter(m -> m.getStock() > 0 && m.getStock() < 10)
                .findFirst().orElseThrow();

        Medicine expiredMed = medicineRepository.findAll().stream()
                .filter(m -> m.getExpiryDate().isBefore(LocalDate.now()))
                .findFirst().orElseThrow();

        // Valid order decrements stock
        mockMvc.perform(post("/api/orders")
                        .header("Authorization", "Bearer " + priyaToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"items": [{"medicineId": %d, "qty": 3}]}
                                """.formatted(paracetamol.getId())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"));

        Medicine updated = medicineRepository.findById(paracetamol.getId()).orElseThrow();
        assertEquals(initialStock - 3, updated.getStock());

        // R4: Out-of-stock fails with 400
        mockMvc.perform(post("/api/orders")
                        .header("Authorization", "Bearer " + priyaToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"items": [{"medicineId": %d, "qty": 1}]}
                                """.formatted(outOfStockMed.getId())))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("out of stock")));

        // R4: Ordering more than available fails with 400
        mockMvc.perform(post("/api/orders")
                        .header("Authorization", "Bearer " + priyaToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"items": [{"medicineId": %d, "qty": 50}]}
                                """.formatted(lowStockMed.getId())))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("left in stock")));

        // R8: Ordering expired medicine fails with 400
        mockMvc.perform(post("/api/orders")
                        .header("Authorization", "Bearer " + priyaToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"items": [{"medicineId": %d, "qty": 1}]}
                                """.formatted(expiredMed.getId())))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("expired")));
    }

    @Test
    void prescriptionOwnershipAndAdminDashboardLiveStats() throws Exception {
        String drRaoToken = login("dr.rao@medicare.in", "doctor123");
        String drKhanToken = login("dr.khan@medicare.in", "doctor123");
        String adminToken = login("admin@medicare.in", "admin123");

        Appointment drRaoAppt = appointmentRepository.findAll().stream()
                .filter(a -> a.getDoctor().getUser().getEmail().equals("dr.rao@medicare.in"))
                .findFirst().orElseThrow();
        Medicine paracetamol = medicineRepository.findAll().get(0);

        // R5: Another doctor cannot write Rx for Dr. Rao's appointment
        mockMvc.perform(post("/api/prescriptions")
                        .header("Authorization", "Bearer " + drKhanToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "appointmentId": %d,
                                  "notes": "Unauthorized attempt",
                                  "items": [{"medicineId": %d, "dose": "1 tab", "frequency": "OD", "duration": "5d", "quantity": 5}]
                                }
                                """.formatted(drRaoAppt.getId(), paracetamol.getId())))
                .andExpect(status().isForbidden());

        // Dr. Rao can write Rx for own appointment
        mockMvc.perform(post("/api/prescriptions")
                        .header("Authorization", "Bearer " + drRaoToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "appointmentId": %d,
                                  "notes": "Updated clinical advice",
                                  "items": [{"medicineId": %d, "dose": "1 tab", "frequency": "BD", "duration": "5 days", "quantity": 10}]
                                }
                                """.formatted(drRaoAppt.getId(), paracetamol.getId())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.notes").value("Updated clinical advice"));

        // Admin dashboard returns live DB counts
        mockMvc.perform(get("/api/dashboard/admin")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalPatients", greaterThanOrEqualTo(5)))
                .andExpect(jsonPath("$.totalDoctors", greaterThanOrEqualTo(6)))
                .andExpect(jsonPath("$.appointmentsLast7Days", hasSize(7)));
    }
}
