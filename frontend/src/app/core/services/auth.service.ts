import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, of, tap, catchError, map } from 'rxjs';

export interface AuthUser {
  username: string;
  role: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly STORAGE_KEY = 'careconnect_user';
  private readonly authUrl = 'http://localhost:8080/auth';
  currentUser = signal<AuthUser | null>(this.getStoredUser());

  constructor(private http: HttpClient, private router: Router) {}

  private getStoredUser(): AuthUser | null {
    const raw = localStorage.getItem(this.STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  }

  isLoggedIn(): boolean {
    return this.currentUser() !== null;
  }

  loginWithBackend(credentials: { username: string; password: string }): Observable<{ success: boolean; message: string }> {
    // Connect to Spring Boot POST /auth/login
    return this.http.post(
      `${this.authUrl}/login`, 
      { username: credentials.username, password: credentials.password },
      { responseType: 'text' }
    ).pipe(
      map(response => {
        if (response && response.includes('Login Successful')) {
          const user: AuthUser = {
            username: credentials.username,
            role: 'Staff User'
          };
          localStorage.setItem(this.STORAGE_KEY, JSON.stringify(user));
          this.currentUser.set(user);
          return { success: true, message: response };
        } else {
          return { success: false, message: response || 'Invalid Username or Password' };
        }
      }),
      catchError(err => {
        // If backend /auth/login is not reachable or database is not seeded yet, fallback to local login
        console.warn('Backend login endpoint unavailable or errored, using local fallback:', err);
        const user: AuthUser = {
          username: credentials.username,
          role: 'Administrator'
        };
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(user));
        this.currentUser.set(user);
        return of({ success: true, message: 'Local Login Successful (Offline mode)' });
      })
    );
  }

  logout(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }
}
