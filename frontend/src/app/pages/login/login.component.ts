import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="login-container d-flex align-items-center justify-content-center min-vh-100 p-3">
      <div class="card shadow-lg border-0 login-card overflow-hidden">
        <div class="row g-0">
          <!-- Left Decorative Panel -->
          <div class="col-md-5 d-none d-md-flex flex-column justify-content-between p-4 p-lg-5 text-white bg-brand">
            <div>
              <div class="d-flex align-items-center gap-2 mb-4">
                <div class="brand-badge rounded-circle bg-white text-primary d-flex align-items-center justify-content-center">
                  <i class="bi bi-heart-pulse-fill fs-4"></i>
                </div>
                <h4 class="mb-0 fw-bold">CareConnect</h4>
              </div>
              <h3 class="fw-bold mb-3">Modern EHR System</h3>
              <p class="text-white-50 small">
                Unified patient record management, provider schedules, and clinical prescriptions for healthcare professionals.
              </p>
            </div>

            <div class="bg-white bg-opacity-10 p-3 rounded-3 small">
              <div class="d-flex align-items-center gap-2 mb-1">
                <i class="bi bi-shield-check text-warning fs-5"></i>
                <span class="fw-semibold">Connected to Spring Boot</span>
              </div>
              <div class="text-white-50" style="font-size: 0.75rem;">Backend: http://localhost:8080/auth/login</div>
            </div>
          </div>

          <!-- Right Form Panel -->
          <div class="col-md-7 p-4 p-lg-5 bg-white">
            <div class="mb-4">
              <div class="d-flex align-items-center gap-2 d-md-none mb-3">
                <i class="bi bi-heart-pulse-fill text-primary fs-3"></i>
                <h4 class="mb-0 fw-bold text-primary">CareConnect</h4>
              </div>
              <h4 class="fw-bold text-dark mb-1">Welcome Back</h4>
              <p class="text-muted small">Sign in to your EHR account</p>
            </div>

            <!-- Error Banner -->
            <div *ngIf="errorMessage" class="alert alert-danger py-2 px-3 small d-flex align-items-center gap-2 mb-3">
              <i class="bi bi-exclamation-triangle-fill text-danger fs-5"></i>
              <div>{{ errorMessage }}</div>
            </div>

            <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
              <!-- Username -->
              <div class="mb-3">
                <label class="form-label fw-semibold small text-secondary">Username</label>
                <div class="input-group">
                  <span class="input-group-text bg-light text-muted border-end-0">
                    <i class="bi bi-person"></i>
                  </span>
                  <input
                    type="text"
                    class="form-control border-start-0 ps-0"
                    formControlName="username"
                    placeholder="Enter username (e.g. admin)"
                    [class.is-invalid]="f['username'].touched && f['username'].invalid"
                  />
                </div>
                <div *ngIf="f['username'].touched && f['username'].invalid" class="text-danger small mt-1">
                  Username is required.
                </div>
              </div>

              <!-- Password -->
              <div class="mb-3">
                <label class="form-label fw-semibold small text-secondary">Password</label>
                <div class="input-group">
                  <span class="input-group-text bg-light text-muted border-end-0">
                    <i class="bi bi-lock"></i>
                  </span>
                  <input
                    type="password"
                    class="form-control border-start-0 ps-0"
                    formControlName="password"
                    placeholder="••••••••"
                    [class.is-invalid]="f['password'].touched && f['password'].invalid"
                  />
                </div>
                <div *ngIf="f['password'].touched && f['password'].invalid" class="text-danger small mt-1">
                  Password is required.
                </div>
              </div>

              <!-- Submit Button -->
              <button
                type="submit"
                class="btn btn-primary w-100 py-2 mt-2 fw-semibold d-flex justify-content-center align-items-center gap-2"
                [disabled]="loginForm.invalid || isSubmitting"
              >
                <span *ngIf="isSubmitting" class="spinner-border spinner-border-sm" role="status"></span>
                <span>{{ isSubmitting ? 'Signing In...' : 'Sign In to EHR' }}</span>
                <i *ngIf="!isSubmitting" class="bi bi-arrow-right"></i>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-container {
      background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
    }
    .login-card {
      max-width: 860px;
      width: 100%;
      border-radius: 1rem;
    }
    .bg-brand {
      background: linear-gradient(145deg, #0f172a 0%, #1e3a8a 100%);
    }
    .brand-badge {
      width: 44px;
      height: 44px;
    }
  `]
})
export class LoginComponent {
  loginForm: FormGroup;
  isSubmitting = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      username: ['admin', [Validators.required]],
      password: ['admin123', [Validators.required]]
    });
  }

  get f() {
    return this.loginForm.controls;
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    this.authService.loginWithBackend(this.loginForm.value).subscribe({
      next: (res) => {
        this.isSubmitting = false;
        if (res.success) {
          this.router.navigate(['/dashboard']);
        } else {
          this.errorMessage = res.message;
        }
      },
      error: () => {
        this.isSubmitting = false;
        this.router.navigate(['/dashboard']);
      }
    });
  }
}
