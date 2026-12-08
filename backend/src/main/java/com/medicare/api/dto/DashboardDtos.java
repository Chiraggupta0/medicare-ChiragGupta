package com.medicare.api.dto;

import java.math.BigDecimal;
import java.util.List;

public class DashboardDtos {

    public record PatientDashboardDto(
            long upcomingAppointments,
            long activePrescriptions,
            long labReportsReady,
            BigDecimal medicineSpendThisMonth,
            AppointmentDtos.AppointmentDto nextAppointment,
            List<AppointmentDtos.AppointmentDto> recentVisits,
            List<String> notifications
    ) {}

    public record DoctorDashboardDto(
            long todayTotal,
            long todayWaiting,
            long todayCompleted,
            long totalPatientsSeen,
            List<AppointmentDtos.AppointmentDto> todayQueue
    ) {}

    public record PharmacistDashboardDto(
            long totalMedicines,
            long lowStockCount,
            long outOfStockCount,
            long expiredCount,
            long pendingOrdersCount,
            List<PharmacyDtos.MedicineDto> alertMedicines
    ) {}

    public record DailyCountPoint(
            String day,
            String date,
            long count,
            BigDecimal revenue
    ) {}

    public record DepartmentSlice(
            String department,
            long count,
            double percentage
    ) {}

    public record RecentRegistrationDto(
            Long userId,
            String name,
            String email,
            String role,
            String createdAt
    ) {}

    public record AdminDashboardDto(
            long totalPatients,
            long totalDoctors,
            long activeDoctors,
            long todayAppointments,
            long totalAppointments,
            BigDecimal totalRevenue,
            BigDecimal consultationRevenue,
            BigDecimal pharmacyRevenue,
            List<DailyCountPoint> appointmentsLast7Days,
            List<DepartmentSlice> patientsByDepartment,
            List<AppointmentDtos.AppointmentDto> latestAppointments,
            List<PharmacyDtos.MedicineDto> lowStockMedicines,
            List<RecentRegistrationDto> recentRegistrations
    ) {}
}
