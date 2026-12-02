import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { CarService } from '../../core/services/car.service';
import { AllocationService } from '../../core/services/allocation.service';
import {
  CarCategory,
  CarRequest,
  CarResponse,
  Transmission
} from '../../core/models/car.model';
import { AllocationStatus } from '../../core/models/allocation.model';
import { TndPricePipe } from '../../shared/pipes/tnd-price.pipe';

@Component({
  selector: 'app-admin-space',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, TndPricePipe],
  templateUrl: './admin-space.component.html',
  styleUrl: './admin-space.component.css'
})
export class AdminSpaceComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  readonly carService = inject(CarService);
  readonly allocationService = inject(AllocationService);

  readonly categories: CarCategory[] = ['CITADINE', 'BERLINE', 'SUV', 'SPORTIVE'];
  readonly transmissions: Transmission[] = ['MANUELLE', 'AUTOMATIQUE'];
  readonly statuses: AllocationStatus[] = ['PENDING', 'APPROVED', 'REJECTED', 'RETURNED'];

  readonly editingCarId = signal<number | null>(null);
  readonly statusFilter = signal<AllocationStatus | ''>('');
  readonly adminNotes = signal<Record<number, string>>({});
  readonly feedbackMessage = signal<string | null>(null);
  readonly errorMessage = signal<string | null>(null);

  readonly carForm = this.fb.group({
    brand: ['', [Validators.required, Validators.minLength(2)]],
    model: ['', [Validators.required, Validators.minLength(1)]],
    category: ['BERLINE' as CarCategory, [Validators.required]],
    pricePerDay: [120, [Validators.required, Validators.min(1)]],
    transmission: ['AUTOMATIQUE' as Transmission, [Validators.required]],
    seats: [5, [Validators.required, Validators.min(2), Validators.max(9)]],
    city: ['Tunis', [Validators.required]],
    imageUrl: [''],
    available: [true]
  });

  ngOnInit(): void {
    this.carService.loadCars().subscribe();
    this.allocationService.loadAllAllocations().subscribe();
  }

  private clearAlerts(): void {
    this.feedbackMessage.set(null);
    this.errorMessage.set(null);
  }

  onSaveCar(): void {
    this.clearAlerts();
    if (this.carForm.invalid) {
      this.carForm.markAllAsTouched();
      return;
    }

    const raw = this.carForm.getRawValue();
    const payload: CarRequest = {
      brand: (raw.brand ?? '').trim(),
      model: (raw.model ?? '').trim(),
      category: raw.category ?? 'BERLINE',
      pricePerDay: Number(raw.pricePerDay),
      transmission: raw.transmission ?? 'AUTOMATIQUE',
      seats: Number(raw.seats),
      city: (raw.city ?? '').trim(),
      imageUrl: raw.imageUrl?.trim() || undefined,
      available: Boolean(raw.available)
    };

    const currentId = this.editingCarId();
    if (currentId !== null) {
      this.carService.updateCar(currentId, payload).subscribe({
        next: () => {
          this.feedbackMessage.set('Véhicule mis à jour avec succès.');
          this.resetCarForm();
        },
        error: (err: HttpErrorResponse) => {
          this.errorMessage.set(err.error?.message || 'Erreur lors de la mise à jour.');
        }
      });
    } else {
      this.carService.createCar(payload).subscribe({
        next: () => {
          this.feedbackMessage.set('Véhicule ajouté au catalogue.');
          this.resetCarForm();
        },
        error: (err: HttpErrorResponse) => {
          this.errorMessage.set(err.error?.message || 'Erreur lors de l\'ajout.');
        }
      });
    }
  }

  startEdit(car: CarResponse): void {
    this.clearAlerts();
    this.editingCarId.set(car.id);
    this.carForm.patchValue({
      brand: car.brand,
      model: car.model,
      category: car.category,
      pricePerDay: car.pricePerDay,
      transmission: car.transmission,
      seats: car.seats,
      city: car.city,
      imageUrl: car.imageUrl ?? '',
      available: car.available
    });
  }

  resetCarForm(): void {
    this.editingCarId.set(null);
    this.carForm.reset({
      brand: '',
      model: '',
      category: 'BERLINE',
      pricePerDay: 120,
      transmission: 'AUTOMATIQUE',
      seats: 5,
      city: 'Tunis',
      imageUrl: '',
      available: true
    });
  }

  onDeleteCar(car: CarResponse): void {
    this.clearAlerts();
    this.carService.deleteCar(car.id).subscribe({
      next: () => {
        this.feedbackMessage.set(`Véhicule ${car.brand} ${car.model} supprimé.`);
        if (this.editingCarId() === car.id) {
          this.resetCarForm();
        }
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(
          err.error?.message || 'Impossible de supprimer ce véhicule (allocations liées).'
        );
      }
    });
  }

  onFilterStatusChange(status: AllocationStatus | ''): void {
    this.statusFilter.set(status);
    this.allocationService.loadAllAllocations(status).subscribe();
  }

  setNoteForAllocation(id: number, note: string): void {
    this.adminNotes.update((prev) => ({ ...prev, [id]: note }));
  }

  onApprove(id: number): void {
    this.clearAlerts();
    const note = this.adminNotes()[id];
    this.allocationService.approveAllocation(id, note).subscribe({
      next: () => {
        this.feedbackMessage.set(`Allocation #${id} approuvée.`);
        this.carService.loadCars().subscribe();
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(err.error?.message || 'Erreur lors de l\'acceptation.');
      }
    });
  }

  onReject(id: number): void {
    this.clearAlerts();
    const note = this.adminNotes()[id];
    this.allocationService.rejectAllocation(id, note).subscribe({
      next: () => {
        this.feedbackMessage.set(`Allocation #${id} refusée.`);
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(err.error?.message || 'Erreur lors du refus.');
      }
    });
  }

  onReturn(id: number): void {
    this.clearAlerts();
    this.allocationService.markAsReturned(id).subscribe({
      next: () => {
        this.feedbackMessage.set(`Véhicule de l'allocation #${id} marqué comme retourné.`);
        this.carService.loadCars().subscribe();
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(err.error?.message || 'Erreur lors du retour.');
      }
    });
  }
}
