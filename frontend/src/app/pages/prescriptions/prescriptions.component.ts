import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, FormsModule } from '@angular/forms';
import { PrescriptionService } from '../../core/services/prescription.service';
import { Prescription } from '../../core/models/prescription.model';

@Component({
  selector: 'app-prescriptions',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <div class="prescriptions-page">
      <!-- Header -->
      <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <h3 class="fw-bold mb-1 text-dark">Prescription Records</h3>
          <p class="text-muted small mb-0">Record and review medication orders, dosages, and clinical instructions.</p>
        </div>
        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary btn-sm" (click)="loadPrescriptions()" [disabled]="isLoading()">
            <i class="bi bi-arrow-clockwise"></i> Refresh
          </button>
          <button class="btn btn-primary btn-sm" (click)="openAddModal()">
            <i class="bi bi-file-earmark-medical-fill"></i> New Prescription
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
                  placeholder="Search by medicine name or dosage..."
                  [(ngModel)]="searchQuery"
                  (ngModelChange)="filterPrescriptions()"
                />
                <button *ngIf="searchQuery" class="btn btn-outline-secondary" (click)="searchQuery = ''; filterPrescriptions()">
                  <i class="bi bi-x"></i>
                </button>
              </div>
            </div>
            <div class="col-auto ms-auto text-muted small">
              Showing <strong>{{ filteredPrescriptions().length }}</strong> of <strong>{{ prescriptions().length }}</strong> prescriptions
            </div>
          </div>
        </div>
      </div>

      <!-- Prescriptions Table Card -->
      <div class="card shadow-sm">
        <div class="card-body p-0">
          <!-- Loading State -->
          <div *ngIf="isLoading()" class="text-center py-5">
            <div class="spinner-border text-warning spinner-border-sm" role="status"></div>
            <div class="text-muted small mt-2">Loading prescriptions from backend...</div>
          </div>

          <!-- Empty State -->
          <div *ngIf="!isLoading() && filteredPrescriptions().length === 0" class="text-center py-5">
            <i class="bi bi-capsule-pill text-muted opacity-50" style="font-size: 3rem;"></i>
            <h6 class="fw-semibold mt-3 mb-1">No prescriptions found</h6>
            <p class="text-muted small">
              {{ searchQuery ? 'No records match search filter.' : 'No prescriptions recorded yet in the backend.' }}
            </p>
            <button *ngIf="!searchQuery" class="btn btn-primary btn-sm mt-2" (click)="openAddModal()">
              <i class="bi bi-file-earmark-medical-fill"></i> Add First Prescription
            </button>
          </div>

          <!-- Table Content -->
          <div class="table-responsive" *ngIf="!isLoading() && filteredPrescriptions().length > 0">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th style="width: 70px;">ID</th>
                  <th>Medicine Name</th>
                  <th>Dosage</th>
                  <th>Frequency</th>
                  <th>Duration</th>
                  <th>Instructions</th>
                  <th class="text-end" style="width: 140px;">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let rx of filteredPrescriptions()">
                  <td class="text-muted fw-bold">#{{ rx.id }}</td>
                  <td>
                    <div class="fw-bold text-dark">
                      <i class="bi bi-capsule text-primary me-1"></i>
                      {{ rx.medicineName }}
                    </div>
                  </td>
                  <td>
                    <span class="badge bg-light text-dark border">
                      {{ rx.dosage }}
                    </span>
                  </td>
                  <td class="small fw-semibold text-secondary">
                    <i class="bi bi-clock-history me-1 text-info"></i> {{ rx.frequency }}
                  </td>
                  <td class="small text-secondary">
                    <i class="bi bi-calendar3 me-1 text-primary"></i> {{ rx.duration }}
                  </td>
                  <td class="small text-muted text-truncate" style="max-width: 240px;" [title]="rx.instructions">
                    {{ rx.instructions || '—' }}
                  </td>
                  <td class="text-end">
                    <button class="btn btn-sm btn-outline-primary me-1" (click)="openEditModal(rx)" title="Edit">
                      <i class="bi bi-pencil-square"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" (click)="confirmDelete(rx)" title="Delete">
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Add / Edit Modal -->
      <div class="modal fade show d-block" *ngIf="showFormModal" tabindex="-1" style="background-color: rgba(15, 23, 42, 0.6);">
        <div class="modal-dialog modal-dialog-centered modal-lg">
          <div class="modal-content shadow-lg border-0">
            <div class="modal-header">
              <h5 class="modal-title fw-bold">
                <i class="bi" [ngClass]="isEditing ? 'bi-pencil-square text-warning' : 'bi-file-earmark-medical text-primary'"></i>
                <span class="ms-2">{{ isEditing ? 'Edit Prescription' : 'Create New Prescription' }}</span>
              </h5>
              <button type="button" class="btn-close" (click)="closeFormModal()"></button>
            </div>
            <form [formGroup]="prescriptionForm" (ngSubmit)="savePrescription()">
              <div class="modal-body p-4">
                <div class="row g-3">
                  <!-- Medicine Name -->
                  <div class="col-md-6">
                    <label class="form-label fw-semibold small">Medicine Name <span class="text-danger">*</span></label>
                    <input
                      type="text"
                      class="form-control"
                      formControlName="medicineName"
                      placeholder="e.g. Paracetamol, Amoxicillin, Metformin"
                      [class.is-invalid]="rf['medicineName'].touched && rf['medicineName'].invalid"
                    />
                    <div *ngIf="rf['medicineName'].touched && rf['medicineName'].invalid" class="invalid-feedback">
                      Medicine name is required.
                    </div>
                  </div>

                  <!-- Dosage -->
                  <div class="col-md-6">
                    <label class="form-label fw-semibold small">Dosage <span class="text-danger">*</span></label>
                    <input
                      type="text"
                      class="form-control"
                      formControlName="dosage"
                      placeholder="e.g. 500mg, 10ml, 1 tablet"
                      [class.is-invalid]="rf['dosage'].touched && rf['dosage'].invalid"
                    />
                    <div *ngIf="rf['dosage'].touched && rf['dosage'].invalid" class="invalid-feedback">
                      Dosage is required.
                    </div>
                  </div>

                  <!-- Frequency -->
                  <div class="col-md-6">
                    <label class="form-label fw-semibold small">Frequency <span class="text-danger">*</span></label>
                    <input
                      type="text"
                      class="form-control"
                      formControlName="frequency"
                      placeholder="e.g. Twice a day, 1-0-1, Every 8 hours"
                      [class.is-invalid]="rf['frequency'].touched && rf['frequency'].invalid"
                    />
                    <div *ngIf="rf['frequency'].touched && rf['frequency'].invalid" class="invalid-feedback">
                      Frequency is required.
                    </div>
                  </div>

                  <!-- Duration -->
                  <div class="col-md-6">
                    <label class="form-label fw-semibold small">Duration <span class="text-danger">*</span></label>
                    <input
                      type="text"
                      class="form-control"
                      formControlName="duration"
                      placeholder="e.g. 5 days, 2 weeks, 1 month"
                      [class.is-invalid]="rf['duration'].touched && rf['duration'].invalid"
                    />
                    <div *ngIf="rf['duration'].touched && rf['duration'].invalid" class="invalid-feedback">
                      Duration is required.
                    </div>
                  </div>

                  <!-- Instructions -->
                  <div class="col-12">
                    <label class="form-label fw-semibold small">Instructions</label>
                    <textarea
                      rows="3"
                      class="form-control"
                      formControlName="instructions"
                      placeholder="e.g. Take after meals with warm water. Complete full course."
                    ></textarea>
                  </div>
                </div>
              </div>
              <div class="modal-footer bg-light">
                <button type="button" class="btn btn-outline-secondary btn-sm" (click)="closeFormModal()">Cancel</button>
                <button type="submit" class="btn btn-primary btn-sm" [disabled]="prescriptionForm.invalid || isSaving">
                  <span *ngIf="isSaving" class="spinner-border spinner-border-sm me-1" role="status"></span>
                  <i *ngIf="!isSaving" class="bi bi-check2"></i>
                  {{ isEditing ? 'Update Prescription' : 'Save Prescription' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <!-- Delete Confirmation Modal -->
      <div class="modal fade show d-block" *ngIf="prescriptionToDelete" tabindex="-1" style="background-color: rgba(15, 23, 42, 0.6);">
        <div class="modal-dialog modal-dialog-centered modal-sm">
          <div class="modal-content shadow-lg border-0 text-center p-3">
            <div class="text-danger my-2">
              <i class="bi bi-exclamation-circle-fill" style="font-size: 3rem;"></i>
            </div>
            <h5 class="fw-bold mb-1">Delete Prescription?</h5>
            <p class="text-muted small mb-3">
              Are you sure you want to remove prescription #{{ prescriptionToDelete.id }} ({{ prescriptionToDelete.medicineName }})?
            </p>
            <div class="d-flex justify-content-center gap-2">
              <button class="btn btn-outline-secondary btn-sm" (click)="prescriptionToDelete = null">Cancel</button>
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
export class PrescriptionsComponent implements OnInit {
  prescriptions = signal<Prescription[]>([]);
  filteredPrescriptions = signal<Prescription[]>([]);
  isLoading = signal(false);
  feedbackMessage = signal<string | null>(null);
  isFeedbackError = signal(false);

  searchQuery = '';
  showFormModal = false;
  isEditing = false;
  editingId: number | null = null;
  isSaving = false;
  isDeleting = false;
  prescriptionToDelete: Prescription | null = null;

  prescriptionForm: FormGroup;

  constructor(
    private prescriptionService: PrescriptionService,
    private fb: FormBuilder
  ) {
    this.prescriptionForm = this.fb.group({
      medicineName: ['', Validators.required],
      dosage: ['', Validators.required],
      frequency: ['', Validators.required],
      duration: ['', Validators.required],
      instructions: ['']
    });
  }

  get rf() {
    return this.prescriptionForm.controls;
  }

  ngOnInit(): void {
    this.loadPrescriptions();
  }

  loadPrescriptions(): void {
    this.isLoading.set(true);
    this.prescriptionService.getAll().subscribe({
      next: (data) => {
        const list = data || [];
        this.prescriptions.set(list);
        this.filterPrescriptions();
        this.isLoading.set(false);
      },
      error: (err) => {
        this.showToast('Failed to load prescriptions from Spring Boot API.', true);
        this.isLoading.set(false);
      }
    });
  }

  filterPrescriptions(): void {
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) {
      this.filteredPrescriptions.set(this.prescriptions());
      return;
    }
    const filtered = this.prescriptions().filter(p =>
      (p.medicineName && p.medicineName.toLowerCase().includes(q)) ||
      (p.dosage && p.dosage.toLowerCase().includes(q)) ||
      (p.frequency && p.frequency.toLowerCase().includes(q))
    );
    this.filteredPrescriptions.set(filtered);
  }

  openAddModal(): void {
    this.isEditing = false;
    this.editingId = null;
    this.prescriptionForm.reset({
      medicineName: '',
      dosage: '',
      frequency: '',
      duration: '',
      instructions: ''
    });
    this.showFormModal = true;
  }

  openEditModal(p: Prescription): void {
    this.isEditing = true;
    this.editingId = p.id ?? null;
    this.prescriptionForm.patchValue({
      medicineName: p.medicineName,
      dosage: p.dosage,
      frequency: p.frequency,
      duration: p.duration,
      instructions: p.instructions
    });
    this.showFormModal = true;
  }

  closeFormModal(): void {
    this.showFormModal = false;
    this.prescriptionForm.reset();
  }

  savePrescription(): void {
    if (this.prescriptionForm.invalid) {
      this.prescriptionForm.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    const payload: Prescription = this.prescriptionForm.value;

    if (this.isEditing && this.editingId != null) {
      payload.id = this.editingId;
      this.prescriptionService.update(this.editingId, payload).subscribe({
        next: () => {
          this.isSaving = false;
          this.closeFormModal();
          this.showToast('Prescription updated successfully.');
          this.loadPrescriptions();
        },
        error: (err) => {
          this.isSaving = false;
          this.showToast('Failed to update prescription in backend.', true);
        }
      });
    } else {
      this.prescriptionService.create(payload).subscribe({
        next: () => {
          this.isSaving = false;
          this.closeFormModal();
          this.showToast('Prescription recorded successfully.');
          this.loadPrescriptions();
        },
        error: (err) => {
          this.isSaving = false;
          this.showToast('Failed to record prescription in backend.', true);
        }
      });
    }
  }

  confirmDelete(p: Prescription): void {
    this.prescriptionToDelete = p;
  }

  executeDelete(): void {
    if (!this.prescriptionToDelete || this.prescriptionToDelete.id == null) return;

    this.isDeleting = true;
    this.prescriptionService.delete(this.prescriptionToDelete.id).subscribe({
      next: () => {
        this.isDeleting = false;
        this.prescriptionToDelete = null;
        this.showToast('Prescription removed.');
        this.loadPrescriptions();
      },
      error: (err) => {
        this.isDeleting = false;
        this.showToast('Failed to delete prescription from backend.', true);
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
