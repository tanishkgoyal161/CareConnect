import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <nav class="navbar navbar-expand bg-white border-bottom px-3 py-2 sticky-top">
      <div class="container-fluid p-0 d-flex justify-content-between align-items-center">
        <!-- Sidebar Toggle & Breadcrumb -->
        <div class="d-flex align-items-center gap-2">
          <button class="btn btn-outline-secondary btn-sm d-md-none" (click)="toggleSidebar.emit()">
            <i class="bi bi-list fs-5"></i>
          </button>
          <div class="d-none d-sm-block">
            <span class="text-muted small">CareConnect EHR</span>
            <span class="mx-2 text-muted">/</span>
            <span class="fw-semibold text-primary">Portal</span>
          </div>
        </div>

        <!-- Right Side: Status Badge, User Info, Logout -->
        <div class="d-flex align-items-center gap-3">
          <span class="badge bg-success-subtle text-success border border-success-subtle d-none d-md-inline-flex align-items-center gap-1">
            <span class="spinner-grow spinner-grow-sm text-success" style="width: 0.5rem; height: 0.5rem;" role="status"></span>
            API Connected (8080)
          </span>

          <div class="dropdown d-flex align-items-center gap-2">
            <div class="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-bold" style="width: 36px; height: 36px; font-size: 0.85rem;">
              {{ (authService.currentUser()?.username || 'A').charAt(0).toUpperCase() }}
            </div>
            <div class="d-none d-md-block text-start lh-sm">
              <div class="fw-bold small">{{ authService.currentUser()?.username || 'Staff User' }}</div>
              <div class="text-muted" style="font-size: 0.75rem;">{{ authService.currentUser()?.role || 'Administrator' }}</div>
            </div>
          </div>

          <button class="btn btn-outline-danger btn-sm" (click)="logout()" title="Sign out">
            <i class="bi bi-box-arrow-right"></i>
            <span class="d-none d-sm-inline">Logout</span>
          </button>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      height: 60px;
      z-index: 1020;
    }
  `]
})
export class NavbarComponent {
  @Output() toggleSidebar = new EventEmitter<void>();

  constructor(public authService: AuthService) {}

  logout(): void {
    this.authService.logout();
  }
}
