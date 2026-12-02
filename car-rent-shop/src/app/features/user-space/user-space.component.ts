import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AllocationService } from '../../core/services/allocation.service';
import { AuthService } from '../../core/services/auth.service';
import { AllocationStatus } from '../../core/models/allocation.model';
import { TndPricePipe } from '../../shared/pipes/tnd-price.pipe';

@Component({
  selector: 'app-user-space',
  standalone: true,
  imports: [CommonModule, RouterLink, TndPricePipe],
  templateUrl: './user-space.component.html',
  styleUrl: './user-space.component.css'
})
export class UserSpaceComponent implements OnInit {
  readonly authService = inject(AuthService);
  readonly allocationService = inject(AllocationService);

  ngOnInit(): void {
    this.allocationService.loadMyActiveAllocations().subscribe();
    this.allocationService.loadMyHistory().subscribe();
  }

  statusLabel(status: AllocationStatus): string {
    switch (status) {
      case 'PENDING':
        return 'En attente';
      case 'APPROVED':
        return 'Allouée';
      case 'REJECTED':
        return 'Refusée';
      case 'RETURNED':
        return 'Retournée';
    }
  }
}