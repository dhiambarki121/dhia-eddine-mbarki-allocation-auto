import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AllocationRequest,
  AllocationResponse,
  AllocationStatus
} from '../models/allocation.model';

@Injectable({
  providedIn: 'root'
})
export class AllocationService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/allocations`;

  // État réactif avec Signals
  private readonly _myHistory = signal<AllocationResponse[]>([]);
  private readonly _myActiveAllocations = signal<AllocationResponse[]>([]);
  private readonly _adminAllocations = signal<AllocationResponse[]>([]);
  private readonly _loading = signal<boolean>(false);

  readonly myHistory = this._myHistory.asReadonly();
  readonly myActiveAllocations = this._myActiveAllocations.asReadonly();
  readonly adminAllocations = this._adminAllocations.asReadonly();
  readonly loading = this._loading.asReadonly();

  // Espace Utilisateur
  createAllocation(payload: AllocationRequest): Observable<AllocationResponse> {
    return this.http.post<AllocationResponse>(this.baseUrl, payload).pipe(
      tap((created) => this._myHistory.update((list) => [created, ...list]))
    );
  }

  loadMyHistory(): Observable<AllocationResponse[]> {
    this._loading.set(true);
    return this.http.get<AllocationResponse[]>(`${this.baseUrl}/my-history`).pipe(
      tap({
        next: (list) => {
          this._myHistory.set(list);
          this._loading.set(false);
        },
        error: () => this._loading.set(false)
      })
    );
  }

  loadMyActiveAllocations(): Observable<AllocationResponse[]> {
    this._loading.set(true);
    return this.http.get<AllocationResponse[]>(`${this.baseUrl}/my-active`).pipe(
      tap({
        next: (list) => {
          this._myActiveAllocations.set(list);
          this._loading.set(false);
        },
        error: () => this._loading.set(false)
      })
    );
  }

  deleteAllocation(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(
      tap(() => {
        this._myHistory.update((list) => list.filter((item) => item.id !== id));
        this._myActiveAllocations.update((list) => list.filter((item) => item.id !== id));
        this._adminAllocations.update((list) => list.filter((item) => item.id !== id));
      })
    );
  }

  // Espace Admin
  loadAllAllocations(status?: AllocationStatus | ''): Observable<AllocationResponse[]> {
    this._loading.set(true);
    let params = new HttpParams();
    if (status) {
      params = params.set('status', status);
    }

    return this.http.get<AllocationResponse[]>(`${this.baseUrl}/admin`, { params }).pipe(
      tap({
        next: (list) => {
          this._adminAllocations.set(list);
          this._loading.set(false);
        },
        error: () => this._loading.set(false)
      })
    );
  }

  approveAllocation(id: number, adminNote?: string): Observable<AllocationResponse> {
    let params = new HttpParams();
    if (adminNote && adminNote.trim()) {
      params = params.set('adminNote', adminNote.trim());
    }

    return this.http.patch<AllocationResponse>(`${this.baseUrl}/admin/${id}/approve`, null, { params }).pipe(
      tap((updated) => this.replaceAdminItem(updated))
    );
  }

  rejectAllocation(id: number, adminNote?: string): Observable<AllocationResponse> {
    let params = new HttpParams();
    if (adminNote && adminNote.trim()) {
      params = params.set('adminNote', adminNote.trim());
    }

    return this.http.patch<AllocationResponse>(`${this.baseUrl}/admin/${id}/reject`, null, { params }).pipe(
      tap((updated) => this.replaceAdminItem(updated))
    );
  }

  markAsReturned(id: number): Observable<AllocationResponse> {
    return this.http.patch<AllocationResponse>(`${this.baseUrl}/admin/${id}/return`, null).pipe(
      tap((updated) => this.replaceAdminItem(updated))
    );
  }

  private replaceAdminItem(updated: AllocationResponse): void {
    this._adminAllocations.update((list) =>
      list.map((item) => (item.id === updated.id ? updated : item))
    );
  }
}