package com.medicare.api.service;

import com.medicare.api.dto.DoctorDtos;
import com.medicare.api.dto.PageResponse;
import com.medicare.api.entity.*;
import com.medicare.api.exception.ApiException;
import com.medicare.api.repository.AppointmentRepository;
import com.medicare.api.repository.DoctorRepository;
import com.medicare.api.repository.PatientRepository;
import com.medicare.api.repository.ReviewRepository;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class DoctorService {
    private static final DateTimeFormatter LABEL_FMT = DateTimeFormatter.ofPattern("hh:mm a");
    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("HH:mm");

    private static final Map<String, String> SYMPTOM_SPECIALIZATION_MAP = Map.ofEntries(
            Map.entry("fever", "General Physician"),
            Map.entry("cold", "General Physician"),
            Map.entry("cough", "General Physician"),
            Map.entry("flu", "General Physician"),
            Map.entry("headache", "Neurologist"),
            Map.entry("migraine", "Neurologist"),
            Map.entry("dizzy", "Neurologist"),
            Map.entry("nerve", "Neurologist"),
            Map.entry("chest", "Cardiologist"),
            Map.entry("heart", "Cardiologist"),
            Map.entry("bp", "Cardiologist"),
            Map.entry("palpitation", "Cardiologist"),
            Map.entry("skin", "Dermatologist"),
            Map.entry("rash", "Dermatologist"),
            Map.entry("acne", "Dermatologist"),
            Map.entry("allergy", "Dermatologist"),
            Map.entry("child", "Pediatrician"),
            Map.entry("baby", "Pediatrician"),
            Map.entry("kid", "Pediatrician"),
            Map.entry("bone", "Orthopedic"),
            Map.entry("joint", "Orthopedic"),
            Map.entry("knee", "Orthopedic"),
            Map.entry("back", "Orthopedic"),
            Map.entry("fracture", "Orthopedic")
    );

    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;
    private final ReviewRepository reviewRepository;
    private final PatientRepository patientRepository;
    private final DtoMapper mapper;

    public DoctorService(DoctorRepository doctorRepository,
                         AppointmentRepository appointmentRepository,
                         ReviewRepository reviewRepository,
                         PatientRepository patientRepository,
                         DtoMapper mapper) {
        this.doctorRepository = doctorRepository;
        this.appointmentRepository = appointmentRepository;
        this.reviewRepository = reviewRepository;
        this.patientRepository = patientRepository;
        this.mapper = mapper;
    }

    public PageResponse<DoctorDtos.DoctorSummaryDto> searchDoctors(
            String q,
            String specialization,
            Integer minExperience,
            BigDecimal minRating,
            BigDecimal maxFee,
            String availability,
            String sortBy,
            int page,
            int size) {

        Sort sort = switch (sortBy != null ? sortBy : "rating") {
            case "fee_asc" -> Sort.by(Sort.Direction.ASC, "consultationFee");
            case "fee_desc" -> Sort.by(Sort.Direction.DESC, "consultationFee");
            case "experience" -> Sort.by(Sort.Direction.DESC, "experienceYears");
            default -> Sort.by(Sort.Direction.DESC, "rating");
        };

        String query = q == null ? "" : q.trim().toLowerCase();
        String mappedSpecFromSymptom = SYMPTOM_SPECIALIZATION_MAP.entrySet().stream()
                .filter(e -> !query.isEmpty() && query.contains(e.getKey()))
                .map(Map.Entry::getValue)
                .findFirst()
                .orElse(null);

        Specification<Doctor> spec = (root, cq, cb) -> {
            Join<Doctor, User> userJoin = root.join("user");
            List<Predicate> predicates = new ArrayList<>();

            // R9: only active & available doctors appear in search
            predicates.add(cb.isTrue(root.get("isAvailable")));
            predicates.add(cb.isTrue(userJoin.get("isActive")));

            if (!query.isEmpty()) {
                String pattern = "%" + query + "%";
                Predicate byName = cb.like(cb.lower(userJoin.get("name")), pattern);
                Predicate bySpec = cb.like(cb.lower(root.get("specialization")), pattern);
                Predicate byBio = cb.like(cb.lower(cb.coalesce(root.get("bio"), "")), pattern);
                if (mappedSpecFromSymptom != null) {
                    Predicate bySymptom = cb.equal(cb.lower(root.get("specialization")), mappedSpecFromSymptom.toLowerCase());
                    predicates.add(cb.or(byName, bySpec, byBio, bySymptom));
                } else {
                    predicates.add(cb.or(byName, bySpec, byBio));
                }
            }

            if (specialization != null && !specialization.isBlank() && !specialization.equalsIgnoreCase("All")) {
                predicates.add(cb.equal(cb.lower(root.get("specialization")), specialization.trim().toLowerCase()));
            }
            if (minExperience != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("experienceYears"), minExperience));
            }
            if (minRating != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("rating"), minRating));
            }
            if (maxFee != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("consultationFee"), maxFee));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        var resultPage = doctorRepository.findAll(spec, PageRequest.of(page, size, sort));
        List<DoctorDtos.DoctorSummaryDto> mapped = resultPage.getContent().stream()
                .map(this::toSummary)
                .filter(dto -> {
                    if ("today".equalsIgnoreCase(availability)) {
                        return dto.nextAvailableSlot() != null && dto.nextAvailableSlot().startsWith("Today");
                    }
                    if ("tomorrow".equalsIgnoreCase(availability)) {
                        return dto.nextAvailableSlot() != null &&
                                (dto.nextAvailableSlot().startsWith("Today") || dto.nextAvailableSlot().startsWith("Tomorrow"));
                    }
                    return true;
                })
                .toList();

        return new PageResponse<>(
                mapped,
                resultPage.getNumber(),
                resultPage.getSize(),
                resultPage.getTotalElements(),
                resultPage.getTotalPages(),
                resultPage.isLast()
        );
    }

    public List<String> getSpecializations() {
        return doctorRepository.findActiveSpecializations();
    }

    public DoctorDtos.DoctorDetailDto getDoctorDetail(Long doctorId) {
        Doctor doc = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Doctor not found"));
        if (!Boolean.TRUE.equals(doc.getIsAvailable()) || !Boolean.TRUE.equals(doc.getUser().getIsActive())) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Doctor is currently unavailable");
        }
        List<DoctorDtos.ReviewDto> reviews = reviewRepository.findByDoctorIdOrderByCreatedAtDesc(doctorId).stream()
                .map(r -> new DoctorDtos.ReviewDto(
                        r.getId(),
                        r.getPatient().getUser().getName(),
                        r.getRating(),
                        r.getComment(),
                        r.getCreatedAt()
                )).toList();

        return new DoctorDtos.DoctorDetailDto(
                doc.getId(),
                doc.getUser().getId(),
                doc.getUser().getName(),
                doc.getUser().getEmail(),
                doc.getUser().getPhone(),
                doc.getSpecialization(),
                doc.getQualifications(),
                doc.getExperienceYears(),
                doc.getConsultationFee(),
                doc.getRating(),
                doc.getBio(),
                mapper.parseTimings(doc.getTimings()),
                doc.getIsAvailable(),
                computeNextAvailableSlot(doc),
                reviews
        );
    }

    public DoctorDtos.SlotsResponse getDoctorSlots(Long doctorId, LocalDate date) {
        Doctor doc = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Doctor not found"));
        if (!Boolean.TRUE.equals(doc.getIsAvailable()) || !Boolean.TRUE.equals(doc.getUser().getIsActive())) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Doctor is currently unavailable");
        }
        if (date.isBefore(LocalDate.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot view slots for a past date");
        }

        DoctorDtos.TimingsConfig cfg = mapper.parseTimings(doc.getTimings());
        String dayKey = toShortDay(date.getDayOfWeek());
        boolean isWeeklyOff = (cfg.weeklyOff() != null && cfg.weeklyOff().contains(dayKey))
                || (cfg.workingDays() != null && !cfg.workingDays().isEmpty() && !cfg.workingDays().contains(dayKey));

        if (isWeeklyOff) {
            return new DoctorDtos.SlotsResponse(
                    doc.getId(), doc.getUser().getName(), date, true,
                    "Doctor is on weekly off on " + date.getDayOfWeek(), List.of());
        }

        Set<LocalTime> bookedTimes = new HashSet<>();
        appointmentRepository.findByDoctorIdAndAppointmentDateAndStatusNot(doctorId, date, AppointmentStatus.CANCELLED)
                .forEach(a -> bookedTimes.add(a.getSlotTime()));

        List<LocalTime> generated = generateSlotGrid(cfg);
        LocalTime nowTime = LocalTime.now();
        boolean isToday = date.equals(LocalDate.now());

        List<DoctorDtos.SlotDto> slots = generated.stream().map(t -> {
            boolean booked = bookedTimes.contains(t);
            boolean past = isToday && !t.isAfter(nowTime);
            return new DoctorDtos.SlotDto(
                    t.format(TIME_FMT),
                    t.format(LABEL_FMT),
                    booked,
                    past,
                    !booked && !past
            );
        }).toList();

        return new DoctorDtos.SlotsResponse(doc.getId(), doc.getUser().getName(), date, false, "Slots loaded", slots);
    }

    @Transactional
    public DoctorDtos.ReviewDto submitReview(Long userId, Long doctorId, DoctorDtos.CreateReviewRequest req) {
        Patient patient = patientRepository.findByUserId(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN, "Only patients can submit reviews"));

        Appointment appt = appointmentRepository.findById(req.appointmentId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Appointment not found"));

        if (!appt.getPatient().getId().equals(patient.getId()) || !appt.getDoctor().getId().equals(doctorId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only review your own completed visit");
        }
        if (appt.getStatus() != AppointmentStatus.COMPLETED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only completed visits can be reviewed");
        }
        if (reviewRepository.existsByAppointmentId(appt.getId())) {
            throw new ApiException(HttpStatus.CONFLICT, "Review already submitted for this visit");
        }

        Review review = new Review();
        review.setDoctor(appt.getDoctor());
        review.setPatient(patient);
        review.setAppointment(appt);
        review.setRating(req.rating());
        review.setComment(req.comment());
        review = reviewRepository.save(review);

        // Recalculate doctor rating
        List<Review> all = reviewRepository.findByDoctorIdOrderByCreatedAtDesc(doctorId);
        double avg = all.stream().mapToInt(Review::getRating).average().orElse(4.5);
        Doctor doc = appt.getDoctor();
        doc.setRating(BigDecimal.valueOf(avg).setScale(2, RoundingMode.HALF_UP));
        doctorRepository.save(doc);

        return new DoctorDtos.ReviewDto(
                review.getId(),
                patient.getUser().getName(),
                review.getRating(),
                review.getComment(),
                review.getCreatedAt()
        );
    }

    public DoctorDtos.DoctorSummaryDto toSummary(Doctor doc) {
        return new DoctorDtos.DoctorSummaryDto(
                doc.getId(),
                doc.getUser().getId(),
                doc.getUser().getName(),
                doc.getUser().getEmail(),
                doc.getUser().getPhone(),
                doc.getSpecialization(),
                doc.getQualifications(),
                doc.getExperienceYears(),
                doc.getConsultationFee(),
                doc.getRating(),
                doc.getBio(),
                mapper.parseTimings(doc.getTimings()),
                doc.getIsAvailable(),
                doc.getUser().getIsActive(),
                computeNextAvailableSlot(doc)
        );
    }

    public List<LocalTime> generateSlotGrid(DoctorDtos.TimingsConfig cfg) {
        LocalTime start = LocalTime.parse(cfg.startTime());
        LocalTime end = LocalTime.parse(cfg.endTime());
        int step = cfg.slotMinutes() > 0 ? cfg.slotMinutes() : 30;
        List<LocalTime> result = new ArrayList<>();
        LocalTime curr = start;
        while (curr.isBefore(end)) {
            result.add(curr);
            curr = curr.plusMinutes(step);
        }
        return result;
    }

    public String toShortDay(DayOfWeek dow) {
        return switch (dow) {
            case MONDAY -> "MON";
            case TUESDAY -> "TUE";
            case WEDNESDAY -> "WED";
            case THURSDAY -> "THU";
            case FRIDAY -> "FRI";
            case SATURDAY -> "SAT";
            case SUNDAY -> "SUN";
        };
    }

    private String computeNextAvailableSlot(Doctor doc) {
        if (!Boolean.TRUE.equals(doc.getIsAvailable()) || !Boolean.TRUE.equals(doc.getUser().getIsActive())) {
            return "Unavailable";
        }
        DoctorDtos.TimingsConfig cfg = mapper.parseTimings(doc.getTimings());
        List<LocalTime> grid = generateSlotGrid(cfg);
        LocalDate today = LocalDate.now();
        LocalTime now = LocalTime.now();

        for (int i = 0; i < 7; i++) {
            LocalDate d = today.plusDays(i);
            String dayKey = toShortDay(d.getDayOfWeek());
            boolean off = (cfg.weeklyOff() != null && cfg.weeklyOff().contains(dayKey))
                    || (cfg.workingDays() != null && !cfg.workingDays().isEmpty() && !cfg.workingDays().contains(dayKey));
            if (off) continue;

            Set<LocalTime> booked = new HashSet<>();
            appointmentRepository.findByDoctorIdAndAppointmentDateAndStatusNot(doc.getId(), d, AppointmentStatus.CANCELLED)
                    .forEach(a -> booked.add(a.getSlotTime()));

            for (LocalTime t : grid) {
                if (i == 0 && !t.isAfter(now)) continue;
                if (!booked.contains(t)) {
                    String prefix = i == 0 ? "Today" : (i == 1 ? "Tomorrow" : d.toString());
                    return prefix + " " + t.format(LABEL_FMT);
                }
            }
        }
        return "No slots this week";
    }
}
