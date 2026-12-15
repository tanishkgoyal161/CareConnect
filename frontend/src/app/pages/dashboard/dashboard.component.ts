import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PatientService } from '../../core/services/patient.service';
import { DoctorService } from '../../core/services/doctor.service';
import { AppointmentService } from '../../core/services/appointment.service';
import { PrescriptionService } from '../../core/services/prescription.service';
import { Appointment } from '../../core/models/appointment.model';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="dashboard-page">
      <!-- Page Header -->
      <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <h3 class="fw-bold mb-1 text-dark">Clinical Dashboard</h3>
          <p class="text-muted small mb-0">Overview of patient registrations, medical staff, and scheduled consultations.</p>
        </div>
        <div class="d-flex align-items-center gap-2">
          <button class="btn btn-outline-primary btn-sm" (click)="loadDashboardData()" [disabled]="isLoading()">
            <i class="bi bi-arrow-clockwise" [class.spin]="isLoading()"></i> Refresh Data
          </button>
          <a routerLink="/appointments" class="btn btn-primary btn-sm">
            <i class="bi bi-calendar-plus"></i> New Appointment
          </a>
        </div>
      </div>

      <!-- Backend Error / Offline Notice -->
      <div *ngIf="backendError()" class="alert alert-warning border-warning shadow-sm mb-4">
        <div class="d-flex align-items-center gap-2 mb-1">
          <i class="bi bi-exclamation-triangle-fill text-warning fs-5"></i>
          <strong class="text-dark">Backend API Connection Alert</strong>
        </div>
        <div class="small text-secondary">
          Could not fetch data from <code>http://localhost:8080</code>. Please ensure your Spring Boot server is running.
          If CORS errors occur in browser console, make sure your controller has <code>&#64;CrossOrigin(origins = "http://localhost:4200")</code>.
        </div>
      </div>

      <!-- Metric Cards Grid -->
      <div class="row g-3 mb-4">
        <!-- Patients Card -->
        <div class="col-12 col-sm-6 col-xl-3">
          <div class="card h-100 metric-card border-start border-primary border-4">
            <div class="card-body d-flex justify-content-between align-items-center">
              <div>
                <span class="text-muted text-uppercase fw-semibold" style="font-size: 0.75rem;">Total Patients</span>
                <h2 class="fw-bold my-1 text-dark">{{ patientCount() }}</h2>
                <a routerLink="/patients" class="text-primary text-decoration-none small fw-semibold">
                  View Directory <i class="bi bi-arrow-right"></i>
                </a>
              </div>
              <div class="metric-icon bg-primary-subtle text-primary rounded-circle d-flex align-items-center justify-content-center">
                <i class="bi bi-people-fill fs-3"></i>
              </div>
            </div>
          </div>
        </div>

        <!-- Doctors Card -->
        <div class="col-12 col-sm-6 col-xl-3">
          <div class="card h-100 metric-card border-start border-info border-4">
            <div class="card-body d-flex justify-content-between align-items-center">
              <div>
                <span class="text-muted text-uppercase fw-semibold" style="font-size: 0.75rem;">Active Doctors</span>
                <h2 class="fw-bold my-1 text-dark">{{ doctorCount() }}</h2>
                <a routerLink="/doctors" class="text-info text-decoration-none small fw-semibold">
                  View Providers <i class="bi bi-arrow-right"></i>
                </a>
              </div>
              <div class="metric-icon bg-info-subtle text-info rounded-circle d-flex align-items-center justify-content-center">
                <i class="bi bi-person-badge-fill fs-3"></i>
              </div>
            </div>
          </div>
        </div>

        <!-- Appointments Card -->
        <div class="col-12 col-sm-6 col-xl-3">
          <div class="card h-100 metric-card border-start border-success border-4">
            <div class="card-body d-flex justify-content-between align-items-center">
              <div>
                <span class="text-muted text-uppercase fw-semibold" style="font-size: 0.75rem;">Appointments</span>
                <h2 class="fw-bold my-1 text-dark">{{ appointmentCount() }}</h2>
                <a routerLink="/appointments" class="text-success text-decoration-none small fw-semibold">
                  Manage Schedule <i class="bi bi-arrow-right"></i>
                </a>
              </div>
              <div class="metric-icon bg-success-subtle text-success rounded-circle d-flex align-items-center justify-content-center">
                <i class="bi bi-calendar-check-fill fs-3"></i>
              </div>
            </div>
          </div>
        </div>

        <!-- Prescriptions Card -->
        <div class="col-12 col-sm-6 col-xl-3">
          <div class="card h-100 metric-card border-start border-warning border-4">
            <div class="card-body d-flex justify-content-between align-items-center">
              <div>
                <span class="text-muted text-uppercase fw-semibold" style="font-size: 0.75rem;">Prescriptions</span>
                <h2 class="fw-bold my-1 text-dark">{{ prescriptionCount() }}</h2>
                <a routerLink="/prescriptions" class="text-warning text-decoration-none small fw-semibold">
                  Review Scripts <i class="bi bi-arrow-right"></i>
                </a>
              </div>
              <div class="metric-icon bg-warning-subtle text-warning rounded-circle d-flex align-items-center justify-content-center">
                <i class="bi bi-capsule-pill fs-3"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Actions Banner -->
      <div class="card mb-4 bg-white">
        <div class="card-body p-3">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
            <span class="fw-semibold text-secondary small">
              <i class="bi bi-lightning-charge-fill text-warning me-1"></i> Quick EHR Actions:
            </span>
            <div class="d-flex flex-wrap gap-2">
              <a routerLink="/patients" class="btn btn-sm btn-outline-secondary">
                <i class="bi bi-person-plus text-primary"></i> Register Patient
              </a>
              <a routerLink="/doctors" class="btn btn-sm btn-outline-secondary">
                <i class="bi bi-person-badge text-info"></i> Add Doctor
              </a>
              <a routerLink="/appointments" class="btn btn-sm btn-outline-secondary">
                <i class="bi bi-calendar-plus text-success"></i> Schedule Visit
              </a>
              <a routerLink="/prescriptions" class="btn btn-sm btn-outline-secondary">
                <i class="bi bi-file-earmark-medical text-warning"></i> Write Prescription
              </a>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Appointments Table & Quick System Summary -->
      <div class="row g-4">
        <!-- Recent Appointments -->
        <div class="col-12 col-lg-8">
          <div class="card h-100 shadow-sm">
            <div class="card-header d-flex justify-content-between align-items-center bg-white">
              <span class="fw-bold text-dark">
                <i class="bi bi-clock-history me-1 text-primary"></i> Recent Appointments
              </span>
              <a routerLink="/appointments" class="btn btn-link btn-sm text-decoration-none p-0">View All</a>
            </div>
            <div class="card-body p-0">
              <div *ngIf="isLoading()" class="text-center py-4">
                <div class="spinner-border text-primary spinner-border-sm" role="status"></div>
                <div class="text-muted small mt-2">Loading appointments...</div>
              </div>

              <div *ngIf="!isLoading() && recentAppointments().length === 0" class="text-center py-5">
                <i class="bi bi-calendar2-x fs-1 text-muted opacity-50"></i>
                <div class="text-muted small mt-2">No appointments scheduled yet.</div>
              </div>

              <div class="table-responsive" *ngIf="!isLoading() && recentAppointments().length > 0">
                <table class="table table-hover align-middle mb-0">
                  <thead class="table-light">
                    <tr>
                      <th>Patient</th>
                      <th>Date & Time</th>
                      <th>Reason</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let apt of recentAppointments()">
                      <td class="fw-semibold">
                        <i class="bi bi-person-circle text-secondary me-1"></i>
                        {{ apt.patient?.fullName || 'Patient #' + (apt.patient?.id || apt.id) }}
                      </td>
                      <td class="small text-secondary">
                        <i class="bi bi-calendar-event me-1"></i> {{ apt.appointmentDate }}
                        <span class="text-muted ms-1"><i class="bi bi-clock"></i> {{ apt.appointmentTime }}</span>
                      </td>
                      <td class="small text-truncate" style="max-width: 180px;">{{ apt.reason || 'General Checkup' }}</td>
                      <td>
                        <span class="badge badge-pill" [ngClass]="getStatusBadgeClass(apt.status)">
                          {{ apt.status || 'SCHEDULED' }}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <!-- System Architecture & EHR Overview -->
        <div class="col-12 col-lg-4">
          <div class="card h-100 shadow-sm">
            <div class="card-header bg-white">
              <span class="fw-bold text-dark">
                <i class="bi bi-hdd-network-fill me-1 text-info"></i> API Architecture
              </span>
            </div>
            <div class="card-body small">
              <div class="list-group list-group-flush">
                <div class="list-group-item px-0 d-flex justify-content-between align-items-center">
                  <span>Backend Framework</span>
                  <span class="badge bg-secondary">Spring Boot 3</span>
                </div>
                <div class="list-group-item px-0 d-flex justify-content-between align-items-center">
                  <span>Frontend Framework</span>
                  <span class="badge bg-danger">Angular 21</span>
                </div>
                <div class="list-group-item px-0 d-flex justify-content-between align-items-center">
                  <span>REST Base URL</span>
                  <code>http://localhost:8080</code>
                </div>
                <div class="list-group-item px-0 d-flex justify-content-between align-items-center">
                  <span>HTTP Client</span>
                  <span class="text-success fw-semibold">provideHttpClient</span>
                </div>
              </div>

              <div class="mt-3 p-3 bg-light rounded-3">
                <div class="fw-semibold text-dark mb-1">
                  <i class="bi bi-lightbulb text-warning me-1"></i> Quick Tip
                </div>
                <p class="text-muted mb-0" style="font-size: 0.78rem;">
                  All CRUD changes sync automatically with your Spring Boot database. Navigate through the sidebar modules to manage records.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .metric-icon {
      width: 54px;
      height: 54px;
    }
    .spin {
      animation: spin 1s linear infinite;
    }
    @keyframes spin {
      100% { transform: rotate(360deg); }
    }
  `]
})
export class DashboardComponent implements OnInit {
  patientCount = signal(0);
  doctorCount = signal(0);
  appointmentCount = signal(0);
  prescriptionCount = signal(0);
  recentAppointments = signal<Appointment[]>([]);
  isLoading = signal(false);
  backendError = signal(false);

  constructor(
    private patientService: PatientService,
    private doctorService: DoctorService,
    private appointmentService: AppointmentService,
    private prescriptionService: PrescriptionService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.isLoading.set(true);
    this.backendError.set(false);

    forkJoin({
      patients: this.patientService.getAll(),
      doctors: this.doctorService.getAll(),
      appointments: this.appointmentService.getAll(),
      prescriptions: this.prescriptionService.getAll()
    }).subscribe({
      next: (res) => {
        this.patientCount.set(res.patients?.length || 0);
        this.doctorCount.set(res.doctors?.length || 0);
        this.appointmentCount.set(res.appointments?.length || 0);
        this.prescriptionCount.set(res.prescriptions?.length || 0);
        this.recentAppointments.set(res.appointments ? res.appointments.slice(-5).reverse() : []);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.warn('Dashboard could not reach Spring Boot API:', err);
        this.backendError.set(true);
        this.isLoading.set(false);
      }
    });
  }

  getStatusBadgeClass(status?: string): string {
    switch (status?.toUpperCase()) {
      case 'COMPLETED':
        return 'bg-success text-white';
      case 'CANCELLED':
        return 'bg-danger text-white';
      case 'IN_PROGRESS':
        return 'bg-warning text-dark';
      default:
        return 'bg-primary text-white';
    }
  }
}
