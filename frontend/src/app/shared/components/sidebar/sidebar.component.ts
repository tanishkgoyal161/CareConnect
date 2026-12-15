import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <div class="sidebar d-flex flex-column flex-shrink-0 text-white p-3">
      <!-- Brand Header -->
      <a routerLink="/dashboard" class="d-flex align-items-center mb-4 text-white text-decoration-none px-2 pt-2">
        <div class="brand-icon me-2 rounded-3 d-flex align-items-center justify-content-center">
          <i class="bi bi-heart-pulse-fill fs-4 text-white"></i>
        </div>
        <div>
          <span class="fs-5 fw-bold brand-text">CareConnect</span>
          <div class="small text-secondary" style="font-size: 0.72rem; letter-spacing: 0.05em;">PATIENT-PROVIDER EHR</div>
        </div>
      </a>

      <hr class="border-secondary my-2 opacity-25">

      <!-- Navigation Links -->
      <ul class="nav nav-pills flex-column mb-auto mt-2 gap-1">
        <li class="nav-item">
          <a routerLink="/dashboard" routerLinkActive="active" class="nav-link text-white-50 d-flex align-items-center gap-3 py-2 px-3 rounded-3" (click)="closeSidebarOnMobile()">
            <i class="bi bi-speedometer2 fs-5"></i>
            <span>Dashboard</span>
          </a>
        </li>
        <li class="nav-item">
          <a routerLink="/patients" routerLinkActive="active" class="nav-link text-white-50 d-flex align-items-center gap-3 py-2 px-3 rounded-3" (click)="closeSidebarOnMobile()">
            <i class="bi bi-people-fill fs-5"></i>
            <span>Patients</span>
          </a>
        </li>
        <li class="nav-item">
          <a routerLink="/doctors" routerLinkActive="active" class="nav-link text-white-50 d-flex align-items-center gap-3 py-2 px-3 rounded-3" (click)="closeSidebarOnMobile()">
            <i class="bi bi-person-badge-fill fs-5"></i>
            <span>Doctors</span>
          </a>
        </li>
        <li class="nav-item">
          <a routerLink="/appointments" routerLinkActive="active" class="nav-link text-white-50 d-flex align-items-center gap-3 py-2 px-3 rounded-3" (click)="closeSidebarOnMobile()">
            <i class="bi bi-calendar-check-fill fs-5"></i>
            <span>Appointments</span>
          </a>
        </li>
        <li class="nav-item">
          <a routerLink="/prescriptions" routerLinkActive="active" class="nav-link text-white-50 d-flex align-items-center gap-3 py-2 px-3 rounded-3" (click)="closeSidebarOnMobile()">
            <i class="bi bi-capsule-pill fs-5"></i>
            <span>Prescriptions</span>
          </a>
        </li>
      </ul>

      <hr class="border-secondary my-3 opacity-25">

      <!-- Footer Info -->
      <div class="p-2 rounded bg-dark bg-opacity-50 text-secondary" style="font-size: 0.75rem;">
        <div class="d-flex align-items-center gap-2 mb-1">
          <span class="badge bg-primary">v1.0.0</span>
          <span class="text-light">Spring Boot EHR</span>
        </div>
        <div class="text-truncate">Connected: localhost:8080</div>
      </div>
    </div>
  `,
  styles: [`
    .sidebar {
      width: 260px;
      min-height: 100vh;
      background: #0f172a;
    }
    .brand-icon {
      width: 40px;
      height: 40px;
      background: linear-gradient(135deg, #0d6efd 0%, #0284c7 100%);
    }
    .brand-text {
      letter-spacing: -0.02em;
    }
    .nav-link {
      transition: all 0.2s ease-in-out;
      font-weight: 500;
    }
    .nav-link:hover {
      background-color: rgba(255, 255, 255, 0.08);
      color: #ffffff !important;
    }
    .nav-link.active {
      background: #2563eb !important;
      color: #ffffff !important;
      box-shadow: 0 4px 12px rgba(37, 99, 235, 0.35);
    }
    .nav-link i {
      width: 22px;
      text-align: center;
    }
  `]
})
export class SidebarComponent {
  @Output() closeSidebar = new EventEmitter<void>();

  closeSidebarOnMobile(): void {
    this.closeSidebar.emit();
  }
}
