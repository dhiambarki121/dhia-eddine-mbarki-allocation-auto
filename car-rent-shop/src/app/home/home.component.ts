import { Component, OnInit, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { CarService } from '../core/services/car.service';
import { CarResponse } from '../core/models/car.model';
import { CarCardComponent } from '../shared/components/car-card/car-card.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, CarCardComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  readonly carService = inject(CarService);
  private readonly router = inject(Router);

  readonly featuredCars = computed(() => this.carService.cars().slice(0, 3));

  ngOnInit(): void {
    this.carService.loadCars({ onlyAvailable: true }).subscribe();
  }

  onSelectCar(car: CarResponse): void {
    this.router.navigate(['/cars', car.id]);
  }
}