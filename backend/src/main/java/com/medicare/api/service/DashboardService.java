package com.medicare.api.service;

import com.medicare.api.dto.AppointmentDtos;
import com.medicare.api.dto.DashboardDtos;
import com.medicare.api.dto.PharmacyDtos;
import com.medicare.api.entity.*;
import com.medicare.api.exception.ApiException;
import com.medicare.api.repository.*;
import com.medicare.api.security.UserPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.TextStyle;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DashboardService {
    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;
    private final PrescriptionRepository prescriptionRepository;
    private final MedicineRepository medicineRepository;
    private final PharmacyOrderRepository orderRepository;
    private final LabBookingRepository labBookingRepository;
    private final DtoMapper mapper;

    public DashboardService(UserRepository userRepository,
                            DoctorRepository doctorRepository,
                            PatientRepository patientRepository,
                            AppointmentRepository appointmentRepository,
                            PrescriptionRepository prescriptionRepository,
                            MedicineRepository medicineRepository,
                            PharmacyOrderRepository orderRepository,
                            LabBookingRepository labBookingRepository,
                            DtoMapper mapper) {
        this.userRepository = userRepository;
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
        this.appointmentRepository = appointmentRepository;
        this.prescriptionRepository = prescriptionRepository;
        this.medicineRepository = medicineRepository;
        this.orderRepository = orderRepository;
        this.labBookingRepository = labBookingRepository;
        this.mapper = mapper;
    }

    public DashboardDtos.PatientDashboardDto getPatientDashboard(UserPrincipal principal) {
        Patient patient = patientRepository.findByUserId(principal.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Patient profile not found"));

        LocalDate today = LocalDate.now();
        long upcoming = appointmentRepository.countByPatientIdAndStatusAndAppointmentDateGreaterThanEqual(
                patient.getId(), AppointmentStatus.CONFIRMED, today);
        long activeRx = prescriptionRepository.countByPatientId(patient.getId());
        long readyReports = labBookingRepository.countByPatientIdAndStatus(
                patient.getId(), LabBookingStatus.REPORT_READY);

        LocalDateTime monthStart = today.withDayOfMonth(1).atStartOfDay();
        BigDecimal spend = orderRepository.sumPatientSpendSince(patient.getId(), monthStart);

        var upcomingList = appointmentRepository
                .findTop5ByPatientIdAndStatusAndAppointmentDateGreaterThanEqualOrderByAppointmentDateAscSlotTimeAsc(
                        patient.getId(), AppointmentStatus.CONFIRMED, today);
        AppointmentDtos.AppointmentDto nextAppt = upcomingList.isEmpty() ? null : mapper.toAppointmentDto(upcomingList.get(0));

        List<AppointmentDtos.AppointmentDto> recentVisits = appointmentRepository
                .findTop8ByPatientIdOrderByAppointmentDateDescSlotTimeDesc(patient.getId())
                .stream().map(mapper::toAppointmentDto).toList();

        List<String> notifications = new ArrayList<>();
        if (nextAppt != null) {
            notifications.add("Upcoming appointment with " + nextAppt.doctorName() + " on " + nextAppt.appointmentDate() + " at " + nextAppt.slotTime());
        }
        if (readyReports > 0) {
            notifications.add(readyReports + " lab report(s) are ready for download");
        }
        if (activeRx > 0) {
            notifications.add("You have " + activeRx + " digital prescription(s) available");
        }

        return new DashboardDtos.PatientDashboardDto(
                upcoming, activeRx, readyReports, spend, nextAppt, recentVisits, notifications);
    }

    public DashboardDtos.DoctorDashboardDto getDoctorDashboard(UserPrincipal principal) {
        Doctor doctor = doctorRepository.findByUserId(principal.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Doctor profile not found"));

        LocalDate today = LocalDate.now();
        List<Appointment> todayAppts = appointmentRepository
                .findByDoctorIdAndAppointmentDateOrderBySlotTimeAsc(doctor.getId(), today);

        long totalToday = todayAppts.stream().filter(a -> a.getStatus() != AppointmentStatus.CANCELLED).count();
        long waiting = todayAppts.stream().filter(a -> a.getStatus() == AppointmentStatus.CONFIRMED).count();
        long completed = todayAppts.stream().filter(a -> a.getStatus() == AppointmentStatus.COMPLETED).count();
        long totalPatientsSeen = appointmentRepository.countDistinctPatientsByDoctor(doctor.getId());

        List<AppointmentDtos.AppointmentDto> queue = todayAppts.stream().map(mapper::toAppointmentDto).toList();
        return new DashboardDtos.DoctorDashboardDto(totalToday, waiting, completed, totalPatientsSeen, queue);
    }

    public DashboardDtos.PharmacistDashboardDto getPharmacistDashboard() {
        long totalMeds = medicineRepository.count();
        long lowStock = medicineRepository.countByIsActiveTrueAndStockLessThan(10);
        long outOfStock = medicineRepository.countByIsActiveTrueAndStockEquals(0);
        long expired = medicineRepository.countByIsActiveTrueAndExpiryDateBefore(LocalDate.now());
        long pendingOrders = orderRepository.countByStatus(OrderStatus.PENDING);

        List<PharmacyDtos.MedicineDto> alerts = medicineRepository
                .findByIsActiveTrueAndStockLessThanOrderByStockAsc(10)
                .stream().map(mapper::toMedicineDto).toList();

        return new DashboardDtos.PharmacistDashboardDto(
                totalMeds, lowStock, outOfStock, expired, pendingOrders, alerts);
    }

    public DashboardDtos.AdminDashboardDto getAdminDashboard() {
        long totalPatients = patientRepository.count();
        long totalDoctors = doctorRepository.count();
        long activeDoctors = doctorRepository.countByIsAvailableTrue();
        LocalDate today = LocalDate.now();
        long todayAppointments = appointmentRepository.countByAppointmentDateAndStatusNot(today, AppointmentStatus.CANCELLED);
        long totalAppointments = appointmentRepository.count();

        BigDecimal consultationRev = appointmentRepository.sumCompletedConsultationRevenue();
        BigDecimal pharmacyRev = orderRepository.sumTotalRevenue();
        BigDecimal totalRevenue = consultationRev.add(pharmacyRev);

        // Last 7 days appointment counts & consultation revenue
        LocalDate start = today.minusDays(6);
        List<Appointment> windowAppts = appointmentRepository.findByAppointmentDateBetween(start, today);
        Map<LocalDate, List<Appointment>> byDate = windowAppts.stream()
                .collect(Collectors.groupingBy(Appointment::getAppointmentDate));

        List<DashboardDtos.DailyCountPoint> last7Days = new ArrayList<>();
        for (int i = 0; i < 7; i++) {
            LocalDate d = start.plusDays(i);
            List<Appointment> dayList = byDate.getOrDefault(d, List.of());
            long count = dayList.stream().filter(a -> a.getStatus() != AppointmentStatus.CANCELLED).count();
            BigDecimal rev = dayList.stream()
                    .filter(a -> a.getStatus() == AppointmentStatus.COMPLETED)
                    .map(a -> a.getDoctor().getConsultationFee())
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            String dayLabel = d.getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
            last7Days.add(new DashboardDtos.DailyCountPoint(dayLabel, d.toString(), count, rev));
        }

        // Patients / Appointments by Department
        List<Appointment> allAppts = appointmentRepository.findAll();
        Map<String, Long> deptCounts = allAppts.stream()
                .collect(Collectors.groupingBy(a -> a.getDoctor().getSpecialization(), Collectors.counting()));
        long deptTotal = deptCounts.values().stream().mapToLong(Long::longValue).sum();
        List<DashboardDtos.DepartmentSlice> deptSlices = deptCounts.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .map(e -> {
                    double pct = deptTotal == 0 ? 0.0 : Math.round((e.getValue() * 1000.0) / deptTotal) / 10.0;
                    return new DashboardDtos.DepartmentSlice(e.getKey(), e.getValue(), pct);
                }).toList();

        List<AppointmentDtos.AppointmentDto> latestAppointments = appointmentRepository
                .findTop8ByOrderByCreatedAtDesc().stream().map(mapper::toAppointmentDto).toList();

        List<PharmacyDtos.MedicineDto> lowStockMedicines = medicineRepository
                .findByIsActiveTrueAndStockLessThanOrderByStockAsc(10)
                .stream().map(mapper::toMedicineDto).toList();

        List<DashboardDtos.RecentRegistrationDto> recentRegs = userRepository
                .findTop5ByOrderByCreatedAtDesc().stream()
                .map(u -> new DashboardDtos.RecentRegistrationDto(
                        u.getId(), u.getName(), u.getEmail(), u.getRole().name(), u.getCreatedAt().toString()))
                .toList();

        return new DashboardDtos.AdminDashboardDto(
                totalPatients,
                totalDoctors,
                activeDoctors,
                todayAppointments,
                totalAppointments,
                totalRevenue,
                consultationRev,
                pharmacyRev,
                last7Days,
                deptSlices,
                latestAppointments,
                lowStockMedicines,
                recentRegs
        );
    }

    public String exportAdminReportCsv() {
        StringBuilder sb = new StringBuilder();
        sb.append("Appointment ID,Date,Slot,Patient,Doctor,Specialization,Fee,Status,Reason\n");
        for (Appointment a : appointmentRepository.findAll()) {
            sb.append(a.getId()).append(',')
              .append(a.getAppointmentDate()).append(',')
              .append(a.getSlotTime()).append(',')
              .append(escapeCsv(a.getPatient().getUser().getName())).append(',')
              .append(escapeCsv(a.getDoctor().getUser().getName())).append(',')
              .append(escapeCsv(a.getDoctor().getSpecialization())).append(',')
              .append(a.getDoctor().getConsultationFee()).append(',')
              .append(a.getStatus()).append(',')
              .append(escapeCsv(a.getReason()))
              .append('\n');
        }
        return sb.toString();
    }

    private String escapeCsv(String val) {
        if (val == null) return "";
        String escaped = val.replace("\"", "\"\"");
        return "\"" + escaped + "\"";
    }
}
