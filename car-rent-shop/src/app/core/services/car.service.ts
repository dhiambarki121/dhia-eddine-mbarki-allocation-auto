import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CarFilterParams, CarRequest, CarResponse } from '../models/car.model';

@Injectable({
  providedIn: 'root'
})
export class CarService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/cars`;

  // État réactif avec Signals
  private readonly _cars = signal<CarResponse[]>([]);
  private readonly _selectedCar = signal<CarResponse | null>(null);
  private readonly _loading = signal<boolean>(false);
  private readonly _error = signal<string | null>(null);

  readonly cars = this._cars.asReadonly();
  readonly selectedCar = this._selectedCar.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  loadCars(filters: CarFilterParams = {}): Observable<CarResponse[]> {
    this._loading.set(true);
    this._error.set(null);

    let params = new HttpParams();
    if (filters.onlyAvailable !== undefined) {
      params = params.set('onlyAvailable', String(filters.onlyAvailable));
    }
    if (filters.category) {
      params = params.set('category', filters.category);
    }
    if (filters.transmission) {
      params = params.set('transmission', filters.transmission);
    }
    if (filters.maxPrice !== undefined && filters.maxPrice !== null) {
      params = params.set('maxPrice', String(filters.maxPrice));
    }
    if (filters.city && filters.city.trim()) {
      params = params.set('city', filters.city.trim());
    }
    if (filters.search && filters.search.trim()) {
      params = params.set('search', filters.search.trim());
    }

    return this.http.get<CarResponse[]>(this.baseUrl, { params }).pipe(
      tap({
        next: (cars) => {
          this._cars.set(cars);
          this._loading.set(false);
        },
        error: () => {
          this._error.set('Impossible de charger les véhicules.');
          this._loading.set(false);
        }
      })
    );
  }

  getCarById(id: number): Observable<CarResponse> {
    this._loading.set(true);
    this._error.set(null);

    return this.http.get<CarResponse>(`${this.baseUrl}/${id}`).pipe(
      tap({
        next: (car) => {
          this._selectedCar.set(car);
          this._loading.set(false);
        },
        error: () => {
          this._error.set('Véhicule introuvable.');
          this._loading.set(false);
        }
      })
    );
  }

  // CRUD Admin
  createCar(payload: CarRequest): Observable<CarResponse> {
    return this.http.post<CarResponse>(this.baseUrl, payload).pipe(
      tap((created) => this._cars.update((list) => [...list, created]))
    );
  }

  updateCar(id: number, payload: CarRequest): Observable<CarResponse> {
    return this.http.put<CarResponse>(`${this.baseUrl}/${id}`, payload).pipe(
      tap((updated) => {
        this._cars.update((list) => list.map((c) => (c.id === id ? updated : c)));
        if (this._selectedCar()?.id === id) {
          this._selectedCar.set(updated);
        }
      })
    );
  }

  deleteCar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(
      tap(() => {
        this._cars.update((list) => list.filter((c) => c.id !== id));
        if (this._selectedCar()?.id === id) {
          this._selectedCar.set(null);
        }
      })
    );
  }
}