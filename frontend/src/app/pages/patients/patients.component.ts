import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, FormsModule } from '@angular/forms';
import { PatientService } from '../../core/services/patient.service';
import { Patient } from '../../core/models/patient.model';

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <div class="patients-page">
      <!-- Header -->
      <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <h3 class="fw-bold mb-1 text-dark">Patient Management</h3>
          <p class="text-muted small mb-0">Register, search, view, and update patient medical profiles.</p>
        </div>
        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary btn-sm" (click)="loadPatients()" [disabled]="isLoading()">
            <i class="bi bi-arrow-clockwise"></i> Refresh
          </button>
          <button class="btn btn-primary btn-sm" (click)="openAddModal()">
            <i class="bi bi-person-plus-fill"></i> Add Patient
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
                  placeholder="Search by name, phone, or blood group..."
                  [(ngModel)]="searchQuery"
                  (ngModelChange)="filterPatients()"
                />
                <button *ngIf="searchQuery" class="btn btn-outline-secondary" (click)="searchQuery = ''; filterPatients()">
                  <i class="bi bi-x"></i>
                </button>
              </div>
            </div>
            <div class="col-auto ms-auto text-muted small">
              Showing <strong>{{ filteredPatients().length }}</strong> of <strong>{{ patients().length }}</strong> records
            </div>
          </div>
        </div>
      </div>

      <!-- Patients Table Card -->
      <div class="card shadow-sm">
        <div class="card-body p-0">
          <!-- Loading State -->
          <div *ngIf="isLoading()" class="text-center py-5">
            <div class="spinner-border text-primary spinner-border-sm" role="status"></div>
            <div class="text-muted small mt-2">Loading patients from backend...</div>
          </div>

          <!-- Empty State -->
          <div *ngIf="!isLoading() && filteredPatients().length === 0" class="text-center py-5">
            <i class="bi bi-people text-muted opacity-50" style="font-size: 3rem;"></i>
            <h6 class="fw-semibold mt-3 mb-1">No patients found</h6>
            <p class="text-muted small">
              {{ searchQuery ? 'No records match your search criteria.' : 'No patients registered in the backend yet.' }}
            </p>
            <button *ngIf="!searchQuery" class="btn btn-primary btn-sm mt-2" (click)="openAddModal()">
              <i class="bi bi-person-plus-fill"></i> Register First Patient
            </button>
          </div>

          <!-- Table Content -->
          <div class="table-responsive" *ngIf="!isLoading() && filteredPatients().length > 0">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th style="width: 70px;">ID</th>
                  <th>Patient Name</th>
                  <th>Demographics</th>
                  <th>Blood Group</th>
                  <th>Contact Information</th>
                  <th>Address</th>
                  <th class="text-end" style="width: 140px;">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let p of filteredPatients()">
                  <td class="text-muted fw-bold">#{{ p.id }}</td>
                  <td>
                    <div class="d-flex align-items-center gap-2">
                      <div class="avatar-sm rounded-circle bg-primary-subtle text-primary fw-bold d-flex align-items-center justify-content-center">
                        {{ p.fullName.charAt(0).toUpperCase() }}
                      </div>
                      <div>
                        <span class="fw-semibold text-dark">{{ p.fullName }}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span class="small">{{ p.age }} yrs</span> &bull; 
                    <span class="small text-muted">{{ p.gender }}</span>
                  </td>
                  <td>
                    <span class="badge bg-danger-subtle text-danger border border-danger-subtle fw-semibold">
                      <i class="bi bi-droplet-fill me-1"></i>{{ p.bloodGroup || 'N/A' }}
                    </span>
                  </td>
                  <td class="small">
                    <div><i class="bi bi-telephone text-muted me-1"></i>{{ p.phone }}</div>
                    <div class="text-muted"><i class="bi bi-envelope text-muted me-1"></i>{{ p.email }}</div>
                  </td>
                  <td class="small text-truncate" style="max-width: 180px;" [title]="p.address">
                    {{ p.address || '—' }}
                  </td>
                  <td class="text-end">
                    <button class="btn btn-sm btn-outline-primary me-1" (click)="openEditModal(p)" title="Edit Patient">
                      <i class="bi bi-pencil-square"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" (click)="confirmDelete(p)" title="Delete Patient">
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Add / Edit Patient Modal Backdrop & Dialog -->
      <div class="modal fade show d-block" *ngIf="showFormModal" tabindex="-1" style="background-color: rgba(15, 23, 42, 0.6);">
        <div class="modal-dialog modal-dialog-centered modal-lg">
          <div class="modal-content shadow-lg border-0">
            <div class="modal-header">
              <h5 class="modal-title fw-bold">
                <i class="bi" [ngClass]="isEditing ? 'bi-pencil-square text-warning' : 'bi-person-plus text-primary'"></i>
                <span class="ms-2">{{ isEditing ? 'Edit Patient Record' : 'Register New Patient' }}</span>
              </h5>
              <button type="button" class="btn-close" (click)="closeFormModal()"></button>
            </div>
            <form [formGroup]="patientForm" (ngSubmit)="savePatient()">
              <div class="modal-body p-4">
                <div class="row g-3">
                  <!-- Full Name -->
                  <div class="col-md-12">
                    <label class="form-label fw-semibold small">Full Name <span class="text-danger">*</span></label>
                    <input
                      type="text"
                      class="form-control"
                      formControlName="fullName"
                      placeholder="e.g. Jane Doe"
                      [class.is-invalid]="pf['fullName'].touched && pf['fullName'].invalid"
                    />
                    <div *ngIf="pf['fullName'].touched && pf['fullName'].invalid" class="invalid-feedback">
                      Full name is required (min 3 characters).
                    </div>
                  </div>

                  <!-- Age & Gender -->
                  <div class="col-md-4">
                    <label class="form-label fw-semibold small">Age <span class="text-danger">*</span></label>
                    <input
                      type="number"
                      class="form-control"
                      formControlName="age"
                      placeholder="e.g. 29"
                      [class.is-invalid]="pf['age'].touched && pf['age'].invalid"
                    />
                    <div *ngIf="pf['age'].touched && pf['age'].invalid" class="invalid-feedback">
                      Valid age (0 - 150) is required.
                    </div>
                  </div>

                  <div class="col-md-4">
                    <label class="form-label fw-semibold small">Gender <span class="text-danger">*</span></label>
                    <select
                      class="form-select"
                      formControlName="gender"
                      [class.is-invalid]="pf['gender'].touched && pf['gender'].invalid"
                    >
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                    <div *ngIf="pf['gender'].touched && pf['gender'].invalid" class="invalid-feedback">
                      Please select gender.
                    </div>
                  </div>

                  <!-- Blood Group -->
                  <div class="col-md-4">
                    <label class="form-label fw-semibold small">Blood Group <span class="text-danger">*</span></label>
                    <select
                      class="form-select"
                      formControlName="bloodGroup"
                      [class.is-invalid]="pf['bloodGroup'].touched && pf['bloodGroup'].invalid"
                    >
                      <option value="">Select Blood Group</option>
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                    </select>
                    <div *ngIf="pf['bloodGroup'].touched && pf['bloodGroup'].invalid" class="invalid-feedback">
                      Blood group is required.
                    </div>
                  </div>

                  <!-- Phone -->
                  <div class="col-md-6">
                    <label class="form-label fw-semibold small">Phone Number <span class="text-danger">*</span></label>
                    <input
                      type="text"
                      class="form-control"
                      formControlName="phone"
                      placeholder="e.g. +1 555-0199"
                      [class.is-invalid]="pf['phone'].touched && pf['phone'].invalid"
                    />
                    <div *ngIf="pf['phone'].touched && pf['phone'].invalid" class="invalid-feedback">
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
                      placeholder="jane@example.com"
                      [class.is-invalid]="pf['email'].touched && pf['email'].invalid"
                    />
                    <div *ngIf="pf['email'].touched && pf['email'].invalid" class="invalid-feedback">
                      Valid email is required.
                    </div>
                  </div>

                  <!-- Address -->
                  <div class="col-12">
                    <label class="form-label fw-semibold small">Residential Address <span class="text-danger">*</span></label>
                    <textarea
                      rows="2"
                      class="form-control"
                      formControlName="address"
                      placeholder="Street, City, State, Postal Code"
                      [class.is-invalid]="pf['address'].touched && pf['address'].invalid"
                    ></textarea>
                    <div *ngIf="pf['address'].touched && pf['address'].invalid" class="invalid-feedback">
                      Address is required.
                    </div>
                  </div>
                </div>
              </div>
              <div class="modal-footer bg-light">
                <button type="button" class="btn btn-outline-secondary btn-sm" (click)="closeFormModal()">Cancel</button>
                <button type="submit" class="btn btn-primary btn-sm" [disabled]="patientForm.invalid || isSaving">
                  <span *ngIf="isSaving" class="spinner-border spinner-border-sm me-1" role="status"></span>
                  <i *ngIf="!isSaving" class="bi bi-check2"></i>
                  {{ isEditing ? 'Update Patient' : 'Save Patient' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <!-- Delete Confirmation Modal -->
      <div class="modal fade show d-block" *ngIf="patientToDelete" tabindex="-1" style="background-color: rgba(15, 23, 42, 0.6);">
        <div class="modal-dialog modal-dialog-centered modal-sm">
          <div class="modal-content shadow-lg border-0 text-center p-3">
            <div class="text-danger my-2">
              <i class="bi bi-exclamation-circle-fill" style="font-size: 3rem;"></i>
            </div>
            <h5 class="fw-bold mb-1">Delete Patient?</h5>
            <p class="text-muted small mb-3">
              Are you sure you want to delete patient <strong>{{ patientToDelete.fullName }}</strong>? This action cannot be undone.
            </p>
            <div class="d-flex justify-content-center gap-2">
              <button class="btn btn-outline-secondary btn-sm" (click)="patientToDelete = null">Cancel</button>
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
      font-size: 0.85rem;
    }
  `]
})
export class PatientsComponent implements OnInit {
  patients = signal<Patient[]>([]);
  filteredPatients = signal<Patient[]>([]);
  isLoading = signal(false);
  feedbackMessage = signal<string | null>(null);
  isFeedbackError = signal(false);

  searchQuery = '';
  showFormModal = false;
  isEditing = false;
  editingId: number | null = null;
  isSaving = false;
  isDeleting = false;
  patientToDelete: Patient | null = null;

  patientForm: FormGroup;

  constructor(
    private patientService: PatientService,
    private fb: FormBuilder
  ) {
    this.patientForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(3)]],
      age: [null, [Validators.required, Validators.min(0), Validators.max(150)]],
      gender: ['', Validators.required],
      phone: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      bloodGroup: ['', Validators.required],
      address: ['', Validators.required]
    });
  }

  get pf() {
    return this.patientForm.controls;
  }

  ngOnInit(): void {
    this.loadPatients();
  }

  loadPatients(): void {
    this.isLoading.set(true);
    this.patientService.getAll().subscribe({
      next: (data) => {
        const list = data || [];
        this.patients.set(list);
        this.filterPatients();
        this.isLoading.set(false);
      },
      error: (err) => {
        this.showToast('Failed to load patients from Spring Boot API.', true);
        this.isLoading.set(false);
      }
    });
  }

  filterPatients(): void {
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) {
      this.filteredPatients.set(this.patients());
      return;
    }
    const filtered = this.patients().filter(p =>
      p.fullName.toLowerCase().includes(q) ||
      p.phone.toLowerCase().includes(q) ||
      (p.email && p.email.toLowerCase().includes(q)) ||
      (p.bloodGroup && p.bloodGroup.toLowerCase().includes(q))
    );
    this.filteredPatients.set(filtered);
  }

  openAddModal(): void {
    this.isEditing = false;
    this.editingId = null;
    this.patientForm.reset({
      fullName: '',
      age: null,
      gender: '',
      phone: '',
      email: '',
      bloodGroup: '',
      address: ''
    });
    this.showFormModal = true;
  }

  openEditModal(patient: Patient): void {
    this.isEditing = true;
    this.editingId = patient.id ?? null;
    this.patientForm.patchValue({
      fullName: patient.fullName,
      age: patient.age,
      gender: patient.gender,
      phone: patient.phone,
      email: patient.email,
      bloodGroup: patient.bloodGroup,
      address: patient.address
    });
    this.showFormModal = true;
  }

  closeFormModal(): void {
    this.showFormModal = false;
    this.patientForm.reset();
  }

  savePatient(): void {
    if (this.patientForm.invalid) {
      this.patientForm.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    const formPayload: Patient = this.patientForm.value;

    if (this.isEditing && this.editingId != null) {
      this.patientService.update(this.editingId, formPayload).subscribe({
        next: () => {
          this.isSaving = false;
          this.closeFormModal();
          this.showToast('Patient updated successfully.');
          this.loadPatients();
        },
        error: (err) => {
          this.isSaving = false;
          this.showToast('Failed to update patient in backend.', true);
        }
      });
    } else {
      this.patientService.create(formPayload).subscribe({
        next: () => {
          this.isSaving = false;
          this.closeFormModal();
          this.showToast('Patient created successfully.');
          this.loadPatients();
        },
        error: (err) => {
          this.isSaving = false;
          this.showToast('Failed to save patient in backend.', true);
        }
      });
    }
  }

  confirmDelete(patient: Patient): void {
    this.patientToDelete = patient;
  }

  executeDelete(): void {
    if (!this.patientToDelete || this.patientToDelete.id == null) return;

    this.isDeleting = true;
    this.patientService.delete(this.patientToDelete.id).subscribe({
      next: () => {
        this.isDeleting = false;
        this.patientToDelete = null;
        this.showToast('Patient record deleted.');
        this.loadPatients();
      },
      error: (err) => {
        this.isDeleting = false;
        this.showToast('Failed to delete patient from backend.', true);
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
