import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent {
  readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  searchQuery = '';

  onSearch(): void {
    this.router.navigate(['/catalogue'], {
      queryParams: this.searchQuery.trim() ? { search: this.searchQuery.trim() } : {}
    });
  }

  logout(): void {
    this.authService.logout();
  }
}