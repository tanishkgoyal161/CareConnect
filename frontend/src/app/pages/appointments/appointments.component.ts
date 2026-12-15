import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, FormsModule } from '@angular/forms';
import { AppointmentService } from '../../core/services/appointment.service';
import { PatientService } from '../../core/services/patient.service';
import { Appointment } from '../../core/models/appointment.model';
import { Patient } from '../../core/models/patient.model';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <div class="appointments-page">
      <!-- Header -->
      <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <h3 class="fw-bold mb-1 text-dark">Appointment Scheduling</h3>
          <p class="text-muted small mb-0">Book, reschedule, monitor, and update patient clinical visits.</p>
        </div>
        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary btn-sm" (click)="loadData()" [disabled]="isLoading()">
            <i class="bi bi-arrow-clockwise"></i> Refresh
          </button>
          <button class="btn btn-primary btn-sm" (click)="openAddModal()">
            <i class="bi bi-calendar-plus-fill"></i> Book Appointment
          </button>
        </div>
      </div>

      <!-- Toast Feedback Message -->
      <div *ngIf="feedbackMessage()" class="alert alert-dismissible fade show mb-3" [ngClass]="isFeedbackError() ? 'alert-danger' : 'alert-success'" role="alert">
        <i class="bi" [ngClass]="isFeedbackError() ? 'bi-exclamation-triangle-fill' : 'bi-check-circle-fill'"></i>
        <span class="ms-2">{{ feedbackMessage() }}</span>
        <button type="button" class="btn-close" (click)="feedbackMessage.set(null)"></button>
      </div>

      <!-- Filters & Status Tabs -->
      <div class="card mb-4 shadow-sm">
        <div class="card-body p-3">
          <div class="row g-2 align-items-center">
            <div class="col-md-5 col-lg-4">
              <div class="input-group input-group-sm">
                <span class="input-group-text bg-light text-muted border-end-0">
                  <i class="bi bi-search"></i>
                </span>
                <input
                  type="text"
                  class="form-control border-start-0"
                  placeholder="Search reason or patient name..."
                  [(ngModel)]="searchQuery"
                  (ngModelChange)="filterAppointments()"
                />
                <button *ngIf="searchQuery" class="btn btn-outline-secondary" (click)="searchQuery = ''; filterAppointments()">
                  <i class="bi bi-x"></i>
                </button>
              </div>
            </div>

            <!-- Status Filter Badges -->
            <div class="col-md-7 col-lg-8 d-flex justify-content-md-end gap-1 flex-wrap">
              <button
                type="button"
                class="btn btn-sm"
                [ngClass]="selectedStatus === 'ALL' ? 'btn-primary' : 'btn-light border'"
                (click)="setStatusFilter('ALL')"
              >
                All ({{ appointments().length }})
              </button>
              <button
                type="button"
                class="btn btn-sm"
                [ngClass]="selectedStatus === 'SCHEDULED' ? 'btn-primary' : 'btn-light border'"
                (click)="setStatusFilter('SCHEDULED')"
              >
                Scheduled
              </button>
              <button
                type="button"
                class="btn btn-sm"
                [ngClass]="selectedStatus === 'COMPLETED' ? 'btn-success' : 'btn-light border'"
                (click)="setStatusFilter('COMPLETED')"
              >
                Completed
              </button>
              <button
                type="button"
                class="btn btn-sm"
                [ngClass]="selectedStatus === 'CANCELLED' ? 'btn-danger' : 'btn-light border'"
                (click)="setStatusFilter('CANCELLED')"
              >
                Cancelled
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Table Card -->
      <div class="card shadow-sm">
        <div class="card-body p-0">
          <!-- Loading State -->
          <div *ngIf="isLoading()" class="text-center py-5">
            <div class="spinner-border text-success spinner-border-sm" role="status"></div>
            <div class="text-muted small mt-2">Loading appointments from backend...</div>
          </div>

          <!-- Empty State -->
          <div *ngIf="!isLoading() && filteredAppointments().length === 0" class="text-center py-5">
            <i class="bi bi-calendar2-x text-muted opacity-50" style="font-size: 3rem;"></i>
            <h6 class="fw-semibold mt-3 mb-1">No appointments found</h6>
            <p class="text-muted small">
              {{ searchQuery ? 'No records match search filter.' : 'No appointments booked in the system yet.' }}
            </p>
            <button *ngIf="!searchQuery" class="btn btn-primary btn-sm mt-2" (click)="openAddModal()">
              <i class="bi bi-calendar-plus-fill"></i> Book First Appointment
            </button>
          </div>

          <!-- Table Content -->
          <div class="table-responsive" *ngIf="!isLoading() && filteredAppointments().length > 0">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th style="width: 70px;">ID</th>
                  <th>Patient</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Clinical Reason</th>
                  <th>Status</th>
                  <th class="text-end" style="width: 170px;">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let apt of filteredAppointments()">
                  <td class="text-muted fw-bold">#{{ apt.id }}</td>
                  <td>
                    <div class="fw-semibold text-dark">
                      <i class="bi bi-person-fill text-primary me-1"></i>
                      {{ getPatientDisplayName(apt) }}
                    </div>
                  </td>
                  <td>
                    <span class="badge bg-light text-dark border">
                      <i class="bi bi-calendar3 me-1 text-primary"></i> {{ apt.appointmentDate }}
                    </span>
                  </td>
                  <td>
                    <span class="small text-muted fw-semibold">
                      <i class="bi bi-clock me-1"></i> {{ apt.appointmentTime }}
                    </span>
                  </td>
                  <td class="small text-secondary">{{ apt.reason }}</td>
                  <td>
                    <span class="badge badge-pill" [ngClass]="getStatusBadgeClass(apt.status)">
                      {{ apt.status || 'SCHEDULED' }}
                    </span>
                  </td>
                  <td class="text-end">
                    <!-- Quick complete button -->
                    <button
                      *ngIf="apt.status !== 'COMPLETED'"
                      class="btn btn-sm btn-outline-success me-1"
                      (click)="markAsCompleted(apt)"
                      title="Mark as Completed"
                    >
                      <i class="bi bi-check-lg"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-primary me-1" (click)="openEditModal(apt)" title="Edit Appointment">
                      <i class="bi bi-pencil-square"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" (click)="confirmDelete(apt)" title="Delete Appointment">
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Add / Edit Appointment Modal -->
      <div class="modal fade show d-block" *ngIf="showFormModal" tabindex="-1" style="background-color: rgba(15, 23, 42, 0.6);">
        <div class="modal-dialog modal-dialog-centered modal-lg">
          <div class="modal-content shadow-lg border-0">
            <div class="modal-header">
              <h5 class="modal-title fw-bold">
                <i class="bi" [ngClass]="isEditing ? 'bi-pencil-square text-warning' : 'bi-calendar-plus text-success'"></i>
                <span class="ms-2">{{ isEditing ? 'Update Appointment' : 'Book New Appointment' }}</span>
              </h5>
              <button type="button" class="btn-close" (click)="closeFormModal()"></button>
            </div>
            <form [formGroup]="appointmentForm" (ngSubmit)="saveAppointment()">
              <div class="modal-body p-4">
                <div class="row g-3">
                  <!-- Patient Selection -->
                  <div class="col-md-12">
                    <label class="form-label fw-semibold small">Select Patient <span class="text-danger">*</span></label>
                    <select
                      class="form-select"
                      formControlName="patientId"
                      [class.is-invalid]="af['patientId'].touched && af['patientId'].invalid"
                    >
                      <option [ngValue]="null">-- Choose Registered Patient --</option>
                      <option *ngFor="let p of availablePatients" [ngValue]="p.id">
                        {{ p.fullName }} (ID: #{{ p.id }} | Phone: {{ p.phone }} | Blood: {{ p.bloodGroup }})
                      </option>
                    </select>
                    <div *ngIf="af['patientId'].touched && af['patientId'].invalid" class="invalid-feedback">
                      Please select a patient.
                    </div>
                    <div *ngIf="availablePatients.length === 0" class="text-warning small mt-1">
                      <i class="bi bi-exclamation-circle"></i> No patients found in backend. You can add a patient first in the Patients section.
                    </div>
                  </div>

                  <!-- Date & Time -->
                  <div class="col-md-6">
                    <label class="form-label fw-semibold small">Appointment Date <span class="text-danger">*</span></label>
                    <input
                      type="date"
                      class="form-control"
                      formControlName="appointmentDate"
                      [class.is-invalid]="af['appointmentDate'].touched && af['appointmentDate'].invalid"
                    />
                    <div *ngIf="af['appointmentDate'].touched && af['appointmentDate'].invalid" class="invalid-feedback">
                      Date is required.
                    </div>
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-semibold small">Appointment Time <span class="text-danger">*</span></label>
                    <input
                      type="time"
                      class="form-control"
                      formControlName="appointmentTime"
                      [class.is-invalid]="af['appointmentTime'].touched && af['appointmentTime'].invalid"
                    />
                    <div *ngIf="af['appointmentTime'].touched && af['appointmentTime'].invalid" class="invalid-feedback">
                      Time is required.
                    </div>
                  </div>

                  <!-- Status -->
                  <div class="col-md-6">
                    <label class="form-label fw-semibold small">Status <span class="text-danger">*</span></label>
                    <select
                      class="form-select"
                      formControlName="status"
                      [class.is-invalid]="af['status'].touched && af['status'].invalid"
                    >
                      <option value="SCHEDULED">SCHEDULED</option>
                      <option value="COMPLETED">COMPLETED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                    <div *ngIf="af['status'].touched && af['status'].invalid" class="invalid-feedback">
                      Status is required.
                    </div>
                  </div>

                  <!-- Reason -->
                  <div class="col-md-12">
                    <label class="form-label fw-semibold small">Reason for Visit <span class="text-danger">*</span></label>
                    <textarea
                      rows="3"
                      class="form-control"
                      formControlName="reason"
                      placeholder="e.g. Routine checkup, chronic back pain, follow-up on test results..."
                      [class.is-invalid]="af['reason'].touched && af['reason'].invalid"
                    ></textarea>
                    <div *ngIf="af['reason'].touched && af['reason'].invalid" class="invalid-feedback">
                      Reason is required.
                    </div>
                  </div>
                </div>
              </div>
              <div class="modal-footer bg-light">
                <button type="button" class="btn btn-outline-secondary btn-sm" (click)="closeFormModal()">Cancel</button>
                <button type="submit" class="btn btn-primary btn-sm" [disabled]="appointmentForm.invalid || isSaving">
                  <span *ngIf="isSaving" class="spinner-border spinner-border-sm me-1" role="status"></span>
                  <i *ngIf="!isSaving" class="bi bi-check2"></i>
                  {{ isEditing ? 'Update Appointment' : 'Book Appointment' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <!-- Delete Confirmation Modal -->
      <div class="modal fade show d-block" *ngIf="appointmentToDelete" tabindex="-1" style="background-color: rgba(15, 23, 42, 0.6);">
        <div class="modal-dialog modal-dialog-centered modal-sm">
          <div class="modal-content shadow-lg border-0 text-center p-3">
            <div class="text-danger my-2">
              <i class="bi bi-exclamation-circle-fill" style="font-size: 3rem;"></i>
            </div>
            <h5 class="fw-bold mb-1">Delete Appointment?</h5>
            <p class="text-muted small mb-3">
              Are you sure you want to delete appointment #{{ appointmentToDelete.id }}?
            </p>
            <div class="d-flex justify-content-center gap-2">
              <button class="btn btn-outline-secondary btn-sm" (click)="appointmentToDelete = null">Cancel</button>
              <button class="btn btn-danger btn-sm" (click)="executeDelete()" [disabled]="isDeleting">
                <span *ngIf="isDeleting" class="spinner-border spinner-border-sm me-1" role="status"></span>
                <i *ngIf="!isDeleting" class="bi bi-trash"></i>
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>

    </div>
  `
})
export class AppointmentsComponent implements OnInit {
  appointments = signal<Appointment[]>([]);
  filteredAppointments = signal<Appointment[]>([]);
  availablePatients: Patient[] = [];
  isLoading = signal(false);
  feedbackMessage = signal<string | null>(null);
  isFeedbackError = signal(false);

  searchQuery = '';
  selectedStatus = 'ALL';
  showFormModal = false;
  isEditing = false;
  editingId: number | null = null;
  isSaving = false;
  isDeleting = false;
  appointmentToDelete: Appointment | null = null;

  appointmentForm: FormGroup;

  constructor(
    private appointmentService: AppointmentService,
    private patientService: PatientService,
    private fb: FormBuilder
  ) {
    this.appointmentForm = this.fb.group({
      patientId: [null, Validators.required],
      appointmentDate: ['', Validators.required],
      appointmentTime: ['', Validators.required],
      reason: ['', Validators.required],
      status: ['SCHEDULED', Validators.required]
    });
  }

  get af() {
    return this.appointmentForm.controls;
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.isLoading.set(true);

    // Load patients for dropdown
    this.patientService.getAll().subscribe({
      next: (data) => {
        this.availablePatients = data || [];
      },
      error: () => {
        // Patient load error handled gracefully
      }
    });

    // Load appointments
    this.appointmentService.getAll().subscribe({
      next: (data) => {
        const list = data || [];
        this.appointments.set(list);
        this.filterAppointments();
        this.isLoading.set(false);
      },
      error: (err) => {
        this.showToast('Failed to load appointments from Spring Boot API.', true);
        this.isLoading.set(false);
      }
    });
  }

  setStatusFilter(status: string): void {
    this.selectedStatus = status;
    this.filterAppointments();
  }

  filterAppointments(): void {
    const q = this.searchQuery.trim().toLowerCase();
    let result = this.appointments();

    if (this.selectedStatus !== 'ALL') {
      result = result.filter(a => (a.status || 'SCHEDULED').toUpperCase() === this.selectedStatus);
    }

    if (q) {
      result = result.filter(a => {
        const patientName = a.patient?.fullName?.toLowerCase() || '';
        const reason = a.reason?.toLowerCase() || '';
        return patientName.includes(q) || reason.includes(q);
      });
    }

    this.filteredAppointments.set(result);
  }

  getPatientDisplayName(apt: Appointment): string {
    if (apt.patient?.fullName) return apt.patient.fullName;
    if (apt.patient?.id) {
      const match = this.availablePatients.find(p => p.id === apt.patient?.id);
      if (match) return match.fullName;
      return `Patient ID #${apt.patient.id}`;
    }
    return 'Patient #' + apt.id;
  }

  getStatusBadgeClass(status?: string): string {
    switch (status?.toUpperCase()) {
      case 'COMPLETED':
        return 'bg-success text-white';
      case 'CANCELLED':
        return 'bg-danger text-white';
      default:
        return 'bg-primary text-white';
    }
  }

  openAddModal(): void {
    this.isEditing = false;
    this.editingId = null;

    // Default to today's date
    const today = new Date().toISOString().split('T')[0];

    this.appointmentForm.reset({
      patientId: this.availablePatients.length > 0 ? this.availablePatients[0].id : null,
      appointmentDate: today,
      appointmentTime: '10:00',
      reason: '',
      status: 'SCHEDULED'
    });
    this.showFormModal = true;
  }

  openEditModal(apt: Appointment): void {
    this.isEditing = true;
    this.editingId = apt.id ?? null;
    this.appointmentForm.patchValue({
      patientId: apt.patient?.id ?? null,
      appointmentDate: apt.appointmentDate,
      appointmentTime: apt.appointmentTime,
      reason: apt.reason,
      status: apt.status || 'SCHEDULED'
    });
    this.showFormModal = true;
  }

  closeFormModal(): void {
    this.showFormModal = false;
    this.appointmentForm.reset();
  }

  saveAppointment(): void {
    if (this.appointmentForm.invalid) {
      this.appointmentForm.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    const fv = this.appointmentForm.value;

    // Send payload matching Spring Boot entity structure with patient object
    const selectedPatient = this.availablePatients.find(p => p.id === fv.patientId);
    const payload: Appointment = {
      appointmentDate: fv.appointmentDate,
      appointmentTime: fv.appointmentTime,
      reason: fv.reason,
      status: fv.status,
      patient: selectedPatient ? { id: selectedPatient.id } as Patient : ({ id: fv.patientId } as Patient)
    };

    if (this.isEditing && this.editingId != null) {
      payload.id = this.editingId;
      this.appointmentService.update(this.editingId, payload).subscribe({
        next: () => {
          this.isSaving = false;
          this.closeFormModal();
          this.showToast('Appointment updated successfully.');
          this.loadData();
        },
        error: (err) => {
          this.isSaving = false;
          this.showToast('Failed to update appointment in backend.', true);
        }
      });
    } else {
      this.appointmentService.create(payload).subscribe({
        next: () => {
          this.isSaving = false;
          this.closeFormModal();
          this.showToast('Appointment scheduled successfully.');
          this.loadData();
        },
        error: (err) => {
          this.isSaving = false;
          this.showToast('Failed to book appointment in backend.', true);
        }
      });
    }
  }

  markAsCompleted(apt: Appointment): void {
    if (apt.id == null) return;
    const updated: Appointment = { ...apt, status: 'COMPLETED' };
    this.appointmentService.update(apt.id, updated).subscribe({
      next: () => {
        this.showToast(`Appointment #${apt.id} marked as COMPLETED.`);
        this.loadData();
      },
      error: () => {
        this.showToast('Failed to update appointment status.', true);
      }
    });
  }

  confirmDelete(apt: Appointment): void {
    this.appointmentToDelete = apt;
  }

  executeDelete(): void {
    if (!this.appointmentToDelete || this.appointmentToDelete.id == null) return;

    this.isDeleting = true;
    this.appointmentService.delete(this.appointmentToDelete.id).subscribe({
      next: () => {
        this.isDeleting = false;
        this.appointmentToDelete = null;
        this.showToast('Appointment cancelled and removed.');
        this.loadData();
      },
      error: (err) => {
        this.isDeleting = false;
        this.showToast('Failed to delete appointment from backend.', true);
      }
    });
  }

  private showToast(msg: string, isError = false): void {
    this.feedbackMessage.set(msg);
    this.isFeedbackError.set(isError);
    setTimeout(() => {
      if (this.feedbackMessage() === msg) {
        this.feedbackMessage.set(null);
      }
    }, 4000);
  }
}
