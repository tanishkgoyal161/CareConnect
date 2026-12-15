import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, FormsModule } from '@angular/forms';
import { DoctorService } from '../../core/services/doctor.service';
import { Doctor } from '../../core/models/doctor.model';

@Component({
  selector: 'app-doctors',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <div class="doctors-page">
      <!-- Header -->
      <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <h3 class="fw-bold mb-1 text-dark">Medical Staff Directory</h3>
          <p class="text-muted small mb-0">Manage doctor profiles, specializations, credentials, and contact info.</p>
        </div>
        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary btn-sm" (click)="loadDoctors()" [disabled]="isLoading()">
            <i class="bi bi-arrow-clockwise"></i> Refresh
          </button>
          <button class="btn btn-primary btn-sm" (click)="openAddModal()">
            <i class="bi bi-person-badge-fill"></i> Add Doctor
          </button>
        </div>
      </div>

      <!-- Toast Feedback Message -->
      <div *ngIf="feedbackMessage()" class="alert alert-dismissible fade show mb-3" [ngClass]="isFeedbackError() ? 'alert-danger' : 'alert-success'" role="alert">
        <i class="bi" [ngClass]="isFeedbackError() ? 'bi-exclamation-triangle-fill' : 'bi-check-circle-fill'"></i>
        <span class="ms-2">{{ feedbackMessage() }}</span>
        <button type="button" class="btn-close" (click)="feedbackMessage.set(null)"></button>
      </div>

      <!-- Filter / Search Toolbar -->
      <div class="card mb-4 shadow-sm">
        <div class="card-body p-3">
          <div class="row g-2 align-items-center">
            <div class="col-md-6 col-lg-4">
              <div class="input-group input-group-sm">
                <span class="input-group-text bg-light text-muted border-end-0">
                  <i class="bi bi-search"></i>
                </span>
                <input
                  type="text"
                  class="form-control border-start-0"
                  placeholder="Search doctor by name or specialization..."
                  [(ngModel)]="searchQuery"
                  (ngModelChange)="filterDoctors()"
                />
                <button *ngIf="searchQuery" class="btn btn-outline-secondary" (click)="searchQuery = ''; filterDoctors()">
                  <i class="bi bi-x"></i>
                </button>
              </div>
            </div>
            <div class="col-auto ms-auto text-muted small">
              Showing <strong>{{ filteredDoctors().length }}</strong> of <strong>{{ doctors().length }}</strong> doctors
            </div>
          </div>
        </div>
      </div>

      <!-- Doctors Table Card -->
      <div class="card shadow-sm">
        <div class="card-body p-0">
          <!-- Loading State -->
          <div *ngIf="isLoading()" class="text-center py-5">
            <div class="spinner-border text-info spinner-border-sm" role="status"></div>
            <div class="text-muted small mt-2">Loading doctors from backend...</div>
          </div>

          <!-- Empty State -->
          <div *ngIf="!isLoading() && filteredDoctors().length === 0" class="text-center py-5">
            <i class="bi bi-person-badge text-muted opacity-50" style="font-size: 3rem;"></i>
            <h6 class="fw-semibold mt-3 mb-1">No doctors found</h6>
            <p class="text-muted small">
              {{ searchQuery ? 'No records match your search criteria.' : 'No doctors registered in backend yet.' }}
            </p>
            <button *ngIf="!searchQuery" class="btn btn-primary btn-sm mt-2" (click)="openAddModal()">
              <i class="bi bi-person-badge-fill"></i> Add First Doctor
            </button>
          </div>

          <!-- Table Content -->
          <div class="table-responsive" *ngIf="!isLoading() && filteredDoctors().length > 0">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th style="width: 70px;">ID</th>
                  <th>Doctor Name</th>
                  <th>Specialization</th>
                  <th>Experience</th>
                  <th>Contact Information</th>
                  <th class="text-end" style="width: 140px;">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let doc of filteredDoctors()">
                  <td class="text-muted fw-bold">#{{ doc.id }}</td>
                  <td>
                    <div class="d-flex align-items-center gap-2">
                      <div class="avatar-sm rounded-circle bg-info-subtle text-info fw-bold d-flex align-items-center justify-content-center">
                        <i class="bi bi-person-badge"></i>
                      </div>
                      <div>
                        <span class="fw-semibold text-dark">Dr. {{ doc.fullName }}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span class="badge bg-primary-subtle text-primary border border-primary-subtle fw-semibold">
                      {{ doc.specialization }}
                    </span>
                  </td>
                  <td>
                    <span class="badge bg-light text-dark border">
                      {{ doc.experience }} {{ doc.experience === 1 ? 'Year' : 'Years' }} Exp
                    </span>
                  </td>
                  <td class="small">
                    <div><i class="bi bi-telephone text-muted me-1"></i>{{ doc.phone }}</div>
                    <div class="text-muted"><i class="bi bi-envelope text-muted me-1"></i>{{ doc.email }}</div>
                  </td>
                  <td class="text-end">
                    <button class="btn btn-sm btn-outline-primary me-1" (click)="openEditModal(doc)" title="Edit Doctor">
                      <i class="bi bi-pencil-square"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" (click)="confirmDelete(doc)" title="Delete Doctor">
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Add / Edit Doctor Modal -->
      <div class="modal fade show d-block" *ngIf="showFormModal" tabindex="-1" style="background-color: rgba(15, 23, 42, 0.6);">
        <div class="modal-dialog modal-dialog-centered modal-lg">
          <div class="modal-content shadow-lg border-0">
            <div class="modal-header">
              <h5 class="modal-title fw-bold">
                <i class="bi" [ngClass]="isEditing ? 'bi-pencil-square text-warning' : 'bi-person-badge text-info'"></i>
                <span class="ms-2">{{ isEditing ? 'Edit Doctor Details' : 'Add New Doctor' }}</span>
              </h5>
              <button type="button" class="btn-close" (click)="closeFormModal()"></button>
            </div>
            <form [formGroup]="doctorForm" (ngSubmit)="saveDoctor()">
              <div class="modal-body p-4">
                <div class="row g-3">
                  <!-- Full Name -->
                  <div class="col-md-12">
                    <label class="form-label fw-semibold small">Full Name <span class="text-danger">*</span></label>
                    <input
                      type="text"
                      class="form-control"
                      formControlName="fullName"
                      placeholder="e.g. Robert Smith"
                      [class.is-invalid]="df['fullName'].touched && df['fullName'].invalid"
                    />
                    <div *ngIf="df['fullName'].touched && df['fullName'].invalid" class="invalid-feedback">
                      Full name is required (min 3 chars).
                    </div>
                  </div>

                  <!-- Specialization -->
                  <div class="col-md-6">
                    <label class="form-label fw-semibold small">Specialization <span class="text-danger">*</span></label>
                    <input
                      type="text"
                      class="form-control"
                      formControlName="specialization"
                      placeholder="e.g. Cardiology, Pediatrics, General Medicine"
                      [class.is-invalid]="df['specialization'].touched && df['specialization'].invalid"
                    />
                    <div *ngIf="df['specialization'].touched && df['specialization'].invalid" class="invalid-feedback">
                      Specialization is required.
                    </div>
                  </div>

                  <!-- Experience -->
                  <div class="col-md-6">
                    <label class="form-label fw-semibold small">Experience (Years) <span class="text-danger">*</span></label>
                    <input
                      type="number"
                      class="form-control"
                      formControlName="experience"
                      placeholder="e.g. 8"
                      [class.is-invalid]="df['experience'].touched && df['experience'].invalid"
                    />
                    <div *ngIf="df['experience'].touched && df['experience'].invalid" class="invalid-feedback">
                      Valid experience is required (0 - 70).
                    </div>
                  </div>

                  <!-- Phone -->
                  <div class="col-md-6">
                    <label class="form-label fw-semibold small">Phone <span class="text-danger">*</span></label>
                    <input
                      type="text"
                      class="form-control"
                      formControlName="phone"
                      placeholder="e.g. +1 555-0144"
                      [class.is-invalid]="df['phone'].touched && df['phone'].invalid"
                    />
                    <div *ngIf="df['phone'].touched && df['phone'].invalid" class="invalid-feedback">
                      Phone number is required.
                    </div>
                  </div>

                  <!-- Email -->
                  <div class="col-md-6">
                    <label class="form-label fw-semibold small">Email Address <span class="text-danger">*</span></label>
                    <input
                      type="email"
                      class="form-control"
                      formControlName="email"
                      placeholder="doctor@hospital.org"
                      [class.is-invalid]="df['email'].touched && df['email'].invalid"
                    />
                    <div *ngIf="df['email'].touched && df['email'].invalid" class="invalid-feedback">
                      Valid email is required.
                    </div>
                  </div>
                </div>
              </div>
              <div class="modal-footer bg-light">
                <button type="button" class="btn btn-outline-secondary btn-sm" (click)="closeFormModal()">Cancel</button>
                <button type="submit" class="btn btn-primary btn-sm" [disabled]="doctorForm.invalid || isSaving">
                  <span *ngIf="isSaving" class="spinner-border spinner-border-sm me-1" role="status"></span>
                  <i *ngIf="!isSaving" class="bi bi-check2"></i>
                  {{ isEditing ? 'Update Doctor' : 'Save Doctor' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <!-- Delete Confirmation Modal -->
      <div class="modal fade show d-block" *ngIf="doctorToDelete" tabindex="-1" style="background-color: rgba(15, 23, 42, 0.6);">
        <div class="modal-dialog modal-dialog-centered modal-sm">
          <div class="modal-content shadow-lg border-0 text-center p-3">
            <div class="text-danger my-2">
              <i class="bi bi-exclamation-circle-fill" style="font-size: 3rem;"></i>
            </div>
            <h5 class="fw-bold mb-1">Delete Doctor?</h5>
            <p class="text-muted small mb-3">
              Are you sure you want to remove <strong>Dr. {{ doctorToDelete.fullName }}</strong>?
            </p>
            <div class="d-flex justify-content-center gap-2">
              <button class="btn btn-outline-secondary btn-sm" (click)="doctorToDelete = null">Cancel</button>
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
  `,
  styles: [`
    .avatar-sm {
      width: 34px;
      height: 34px;
      font-size: 0.95rem;
    }
  `]
})
export class DoctorsComponent implements OnInit {
  doctors = signal<Doctor[]>([]);
  filteredDoctors = signal<Doctor[]>([]);
  isLoading = signal(false);
  feedbackMessage = signal<string | null>(null);
  isFeedbackError = signal(false);

  searchQuery = '';
  showFormModal = false;
  isEditing = false;
  editingId: number | null = null;
  isSaving = false;
  isDeleting = false;
  doctorToDelete: Doctor | null = null;

  doctorForm: FormGroup;

  constructor(
    private doctorService: DoctorService,
    private fb: FormBuilder
  ) {
    this.doctorForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(3)]],
      specialization: ['', Validators.required],
      experience: [null, [Validators.required, Validators.min(0), Validators.max(70)]],
      phone: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]]
    });
  }

  get df() {
    return this.doctorForm.controls;
  }

  ngOnInit(): void {
    this.loadDoctors();
  }

  loadDoctors(): void {
    this.isLoading.set(true);
    this.doctorService.getAll().subscribe({
      next: (data) => {
        const list = data || [];
        this.doctors.set(list);
        this.filterDoctors();
        this.isLoading.set(false);
      },
      error: (err) => {
        this.showToast('Failed to load doctors from Spring Boot API.', true);
        this.isLoading.set(false);
      }
    });
  }

  filterDoctors(): void {
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) {
      this.filteredDoctors.set(this.doctors());
      return;
    }
    const filtered = this.doctors().filter(d =>
      d.fullName.toLowerCase().includes(q) ||
      d.specialization.toLowerCase().includes(q) ||
      d.email.toLowerCase().includes(q)
    );
    this.filteredDoctors.set(filtered);
  }

  openAddModal(): void {
    this.isEditing = false;
    this.editingId = null;
    this.doctorForm.reset({
      fullName: '',
      specialization: '',
      experience: null,
      phone: '',
      email: ''
    });
    this.showFormModal = true;
  }

  openEditModal(doc: Doctor): void {
    this.isEditing = true;
    this.editingId = doc.id ?? null;
    this.doctorForm.patchValue({
      fullName: doc.fullName,
      specialization: doc.specialization,
      experience: doc.experience,
      phone: doc.phone,
      email: doc.email
    });
    this.showFormModal = true;
  }

  closeFormModal(): void {
    this.showFormModal = false;
    this.doctorForm.reset();
  }

  saveDoctor(): void {
    if (this.doctorForm.invalid) {
      this.doctorForm.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    const payload: Doctor = this.doctorForm.value;

    if (this.isEditing && this.editingId != null) {
      this.doctorService.update(this.editingId, payload).subscribe({
        next: () => {
          this.isSaving = false;
          this.closeFormModal();
          this.showToast('Doctor profile updated.');
          this.loadDoctors();
        },
        error: (err) => {
          this.isSaving = false;
          this.showToast('Failed to update doctor in backend.', true);
        }
      });
    } else {
      this.doctorService.create(payload).subscribe({
        next: () => {
          this.isSaving = false;
          this.closeFormModal();
          this.showToast('Doctor created successfully.');
          this.loadDoctors();
        },
        error: (err) => {
          this.isSaving = false;
          this.showToast('Failed to create doctor in backend.', true);
        }
      });
    }
  }

  confirmDelete(doc: Doctor): void {
    this.doctorToDelete = doc;
  }

  executeDelete(): void {
    if (!this.doctorToDelete || this.doctorToDelete.id == null) return;

    this.isDeleting = true;
    this.doctorService.delete(this.doctorToDelete.id).subscribe({
      next: () => {
        this.isDeleting = false;
        this.doctorToDelete = null;
        this.showToast('Doctor profile deleted.');
        this.loadDoctors();
      },
      error: (err) => {
        this.isDeleting = false;
        this.showToast('Failed to delete doctor from backend.', true);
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
