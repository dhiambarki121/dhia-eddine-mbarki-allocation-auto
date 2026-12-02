import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { CarService } from '../../core/services/car.service';
import { AllocationService } from '../../core/services/allocation.service';
import { AuthService } from '../../core/services/auth.service';
import { TndPricePipe } from '../../shared/pipes/tnd-price.pipe';

/**
 * Validateur personnalisé au niveau du FormGroup :
 * vérifie que startDate et endDate sont cohérentes (endDate >= startDate).
 */
export const dateRangeValidator: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const start = group.get('startDate')?.value;
  const end = group.get('endDate')?.value;

  if (!start || !end) {
    return null;
  }

  const startDate = new Date(start);
  const endDate = new Date(end);

  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    return null;
  }

  return endDate >= startDate ? null : { invalidDateRange: true };
};

@Component({
  selector: 'app-car-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, TndPricePipe],
  templateUrl: './car-detail.component.html',
  styleUrl: './car-detail.component.css'
})
export class CarDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  readonly carService = inject(CarService);
  readonly authService = inject(AuthService);
  private readonly allocationService = inject(AllocationService);

  readonly fallbackImage =
    'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80';

  readonly minDate = new Date().toISOString().split('T')[0];
  readonly submitting = signal(false);
  readonly successMessage = signal<string | null>(null);
  readonly errorMessage = signal<string | null>(null);
  readonly selectedDates = signal<{ startDate: string; endDate: string }>({
    startDate: '',
    endDate: ''
  });

  readonly allocationForm = this.fb.group(
    {
      startDate: ['', [Validators.required]],
      endDate: ['', [Validators.required]]
    },
    { validators: [dateRangeValidator] }
  );

  readonly rentalDays = computed(() => {
    const { startDate, endDate } = this.selectedDates();
    if (!startDate || !endDate) {
      return 0;
    }
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
      return 0;
    }
    const diffMs = end.getTime() - start.getTime();
    return Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
  });

  readonly estimatedTotal = computed(() => {
    const car = this.carService.selectedCar();
    const days = this.rentalDays();
    if (!car || days <= 0) {
      return 0;
    }
    return days * Number(car.pricePerDay);
  });

  ngOnInit(): void {
    this.allocationForm.valueChanges.subscribe((val) => {
      this.selectedDates.set({
        startDate: val.startDate ?? '',
        endDate: val.endDate ?? ''
      });
    });

    const idParam = this.route.snapshot.paramMap.get('id');
    const carId = Number(idParam);
    if (!idParam || Number.isNaN(carId)) {
      this.errorMessage.set('Identifiant de véhicule invalide.');
      return;
    }

    this.carService.getCarById(carId).subscribe();
  }

  openDatePicker(input: HTMLInputElement): void {
    if (input.disabled) {
      return;
    }
    if (typeof input.showPicker === 'function') {
      try {
        input.showPicker();
      } catch {
        input.focus();
      }
    } else {
      input.focus();
    }
  }

  onSubmit(): void {
    this.successMessage.set(null);
    this.errorMessage.set(null);

    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: this.router.url }
      });
      return;
    }

    if (this.allocationForm.invalid) {
      this.allocationForm.markAllAsTouched();
      return;
    }

    const car = this.carService.selectedCar();
    if (!car) {
      return;
    }

    const { startDate, endDate } = this.allocationForm.getRawValue();
    if (!startDate || !endDate) {
      return;
    }

    this.submitting.set(true);
    this.allocationService
      .createAllocation({
        carId: car.id,
        startDate,
        endDate
      })
      .subscribe({
        next: () => {
          this.submitting.set(false);
          this.successMessage.set(
            'Votre demande d\'allocation a bien été enregistrée (statut : PENDING).'
          );
          this.allocationForm.reset();
        },
        error: (err: HttpErrorResponse) => {
          this.submitting.set(false);
          this.errorMessage.set(
            err.error?.message || 'Impossible de soumettre la demande d\'allocation.'
          );
        }
      });
  }
}