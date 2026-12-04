package com.auto.allocation.service;

import com.auto.allocation.dto.allocation.AllocationRequest;
import com.auto.allocation.dto.allocation.AllocationResponse;
import com.auto.allocation.model.Allocation;
import com.auto.allocation.model.Car;
import com.auto.allocation.model.User;
import com.auto.allocation.model.enums.AllocationStatus;
import com.auto.allocation.repository.AllocationRepository;
import com.auto.allocation.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.NoSuchElementException;

@Service
@RequiredArgsConstructor
public class AllocationService {

    private final AllocationRepository allocationRepository;
    private final UserRepository userRepository;
    private final CarService carService;
    private final EmailService emailService;

    @Transactional
    public AllocationResponse createAllocation(String userEmail, AllocationRequest request) {
        if (request.endDate().isBefore(request.startDate())) {
            throw new IllegalArgumentException("La date de fin doit être postérieure ou égale à la date de début");
        }

        User user = userRepository.findByEmailIgnoreCase(userEmail)
                .orElseThrow(() -> new NoSuchElementException("Utilisateur introuvable"));

        Car car = carService.findEntityById(request.carId());
        if (!Boolean.TRUE.equals(car.getAvailable())) {
            throw new IllegalStateException("Ce véhicule n'est pas disponible actuellement");
        }

        boolean hasOverlap = allocationRepository.existsOverlappingAllocation(
                car.getId(),
                request.startDate(),
                request.endDate(),
                List.of(AllocationStatus.PENDING, AllocationStatus.APPROVED)
        );
        if (hasOverlap) {
            throw new IllegalStateException("Ce véhicule est déjà demandé ou alloué sur cette période");
        }

        long days = Math.max(1, ChronoUnit.DAYS.between(request.startDate(), request.endDate()) + 1);
        BigDecimal totalPrice = car.getPricePerDay().multiply(BigDecimal.valueOf(days));

        Allocation allocation = Allocation.builder()
                .user(user)
                .car(car)
                .startDate(request.startDate())
                .endDate(request.endDate())
                .totalPrice(totalPrice)
                .status(AllocationStatus.PENDING)
                .build();

        Allocation saved = allocationRepository.save(allocation);
        return toResponse(saved);
    }

    public List<AllocationResponse> getMyHistory(String userEmail) {
        User user = getUserByEmail(userEmail);
        return allocationRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<AllocationResponse> getMyActiveAllocations(String userEmail) {
        User user = getUserByEmail(userEmail);
        return allocationRepository.findByUserIdAndStatusOrderByStartDateAsc(user.getId(), AllocationStatus.APPROVED)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<AllocationResponse> getAllAllocations(AllocationStatus status) {
        List<Allocation> allocations = (status != null)
                ? allocationRepository.findByStatusOrderByCreatedAtDesc(status)
                : allocationRepository.findAllByOrderByCreatedAtDesc();

        return allocations.stream().map(this::toResponse).toList();
    }

    @Transactional
    public AllocationResponse approveAllocation(Long allocationId, String adminNote) {
        Allocation allocation = findAllocationById(allocationId);

        if (allocation.getStatus() != AllocationStatus.PENDING) {
            throw new IllegalStateException("Seule une demande en attente (PENDING) peut être acceptée");
        }

        Car car = allocation.getCar();
        allocation.setStatus(AllocationStatus.APPROVED);
        if (adminNote != null && !adminNote.isBlank()) {
            allocation.setAdminNote(adminNote.trim());
        }
        car.setAvailable(false);

        Allocation saved = allocationRepository.save(allocation);
        emailService.sendAllocationStatusEmail(saved);
        return toResponse(saved);
    }

    @Transactional
    public AllocationResponse rejectAllocation(Long allocationId, String adminNote) {
        Allocation allocation = findAllocationById(allocationId);

        if (allocation.getStatus() != AllocationStatus.PENDING) {
            throw new IllegalStateException("Seule une demande en attente (PENDING) peut être refusée");
        }

        allocation.setStatus(AllocationStatus.REJECTED);
        if (adminNote != null && !adminNote.isBlank()) {
            allocation.setAdminNote(adminNote.trim());
        }

        Allocation saved = allocationRepository.save(allocation);
        emailService.sendAllocationStatusEmail(saved);
        return toResponse(saved);
    }

    @Transactional
    public AllocationResponse markAsReturned(Long allocationId) {
        Allocation allocation = findAllocationById(allocationId);

        if (allocation.getStatus() != AllocationStatus.APPROVED) {
            throw new IllegalStateException("Seule une allocation approuvée (APPROVED) peut être marquée comme retournée");
        }

        allocation.setStatus(AllocationStatus.RETURNED);
        allocation.getCar().setAvailable(true);

        Allocation saved = allocationRepository.save(allocation);
        return toResponse(saved);
    }

    @Transactional
    public void deleteAllocation(String currentUserEmail, Long allocationId, boolean isAdmin) {
        Allocation allocation = findAllocationById(allocationId);
        boolean isOwner = allocation.getUser().getEmail().equalsIgnoreCase(currentUserEmail);

        if (!isAdmin && !isOwner) {
            throw new AccessDeniedException("Vous n'êtes pas autorisé à supprimer cette allocation");
        }

        if (!isAdmin && allocation.getStatus() != AllocationStatus.PENDING) {
            throw new IllegalStateException("Seule une demande en attente (PENDING) peut être annulée par l'utilisateur");
        }

        if (allocation.getStatus() == AllocationStatus.APPROVED && allocation.getCar() != null) {
            allocation.getCar().setAvailable(true);
        }

        allocationRepository.delete(allocation);
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new NoSuchElementException("Utilisateur introuvable"));
    }

    private Allocation findAllocationById(Long id) {
        return allocationRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Demande d'allocation introuvable avec l'id : " + id));
    }

    public AllocationResponse toResponse(Allocation allocation) {
        return new AllocationResponse(
                allocation.getId(),
                allocation.getUser().getId(),
                allocation.getUser().getFullName(),
                allocation.getUser().getEmail(),
                allocation.getCar().getId(),
                allocation.getCar().getBrand(),
                allocation.getCar().getModel(),
                allocation.getCar().getImageUrl(),
                allocation.getStartDate(),
                allocation.getEndDate(),
                allocation.getTotalPrice(),
                allocation.getStatus(),
                allocation.getAdminNote(),
                allocation.getCreatedAt()
        );
    }
}