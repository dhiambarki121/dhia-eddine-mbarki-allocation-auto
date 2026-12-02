import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CarService } from '../core/services/car.service';
import {
  CarCategory,
  CarFilterParams,
  CarResponse,
  Transmission
} from '../core/models/car.model';
import { CarCardComponent } from '../shared/components/car-card/car-card.component';

@Component({
  selector: 'app-catalogue',
  standalone: true,
  imports: [CommonModule, FormsModule, CarCardComponent],
  templateUrl: './catalogue.component.html',
  styleUrl: './catalogue.component.css'
})
export class CatalogueComponent implements OnInit {
  readonly carService = inject(CarService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly categories: CarCategory[] = ['CITADINE', 'BERLINE', 'SUV', 'SPORTIVE'];
  readonly transmissions: Transmission[] = ['MANUELLE', 'AUTOMATIQUE'];

  filters: CarFilterParams = {
    onlyAvailable: false,
    category: '',
    transmission: '',
    maxPrice: null,
    city: '',
    search: ''
  };

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.filters.search = params['search'] || '';
      this.filters.city = params['city'] || '';
      this.applyFilters();
    });
  }

  applyFilters(): void {
    this.carService.loadCars(this.filters).subscribe();
  }

  resetFilters(): void {
    this.filters = {
      onlyAvailable: false,
      category: '',
      transmission: '',
      maxPrice: null,
      city: '',
      search: ''
    };
    this.router.navigate(['/catalogue']);
    this.applyFilters();
  }

  onSelectCar(car: CarResponse): void {
    this.router.navigate(['/cars', car.id]);
  }
}