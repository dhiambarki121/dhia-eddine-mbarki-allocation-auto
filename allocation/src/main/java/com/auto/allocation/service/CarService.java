package com.auto.allocation.service;

import com.auto.allocation.dto.car.CarRequest;
import com.auto.allocation.dto.car.CarResponse;
import com.auto.allocation.model.Car;
import com.auto.allocation.model.enums.CarCategory;
import com.auto.allocation.model.enums.Transmission;
import com.auto.allocation.repository.CarRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.NoSuchElementException;

@Service
@RequiredArgsConstructor
public class CarService {

    private final CarRepository carRepository;

    public List<CarResponse> getCars(
            boolean onlyAvailable,
            CarCategory category,
            Transmission transmission,
            BigDecimal maxPrice,
            String city,
            String search
    ) {
        String cleanCity = (city != null && !city.isBlank()) ? city.trim() : null;
        String cleanSearch = (search != null && !search.isBlank()) ? search.trim() : null;

        return carRepository.searchCars(onlyAvailable, category, transmission, maxPrice, cleanCity, cleanSearch)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public CarResponse getCarById(Long id) {
        Car car = findEntityById(id);
        return toResponse(car);
    }

    @Transactional
    public CarResponse createCar(CarRequest request) {
        Car car = Car.builder()
                .brand(request.brand().trim())
                .model(request.model().trim())
                .category(request.category())
                .pricePerDay(request.pricePerDay())
                .transmission(request.transmission())
                .seats(request.seats())
                .city(request.city().trim())
                .imageUrl(request.imageUrl())
                .available(request.available() != null ? request.available() : true)
                .build();

        return toResponse(carRepository.save(car));
    }

    @Transactional
    public CarResponse updateCar(Long id, CarRequest request) {
        Car car = findEntityById(id);
        car.setBrand(request.brand().trim());
        car.setModel(request.model().trim());
        car.setCategory(request.category());
        car.setPricePerDay(request.pricePerDay());
        car.setTransmission(request.transmission());
        car.setSeats(request.seats());
        car.setCity(request.city().trim());
        car.setImageUrl(request.imageUrl());
        if (request.available() != null) {
            car.setAvailable(request.available());
        }

        return toResponse(carRepository.save(car));
    }

    @Transactional
    public void deleteCar(Long id) {
        Car car = findEntityById(id);
        carRepository.delete(car);
    }

    public Car findEntityById(Long id) {
        return carRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Véhicule introuvable avec l'id : " + id));
    }

    public CarResponse toResponse(Car car) {
        return new CarResponse(
                car.getId(),
                car.getBrand(),
                car.getModel(),
                car.getCategory(),
                car.getPricePerDay(),
                car.getTransmission(),
                car.getSeats(),
                car.getCity(),
                car.getImageUrl(),
                Boolean.TRUE.equals(car.getAvailable())
        );
    }
}