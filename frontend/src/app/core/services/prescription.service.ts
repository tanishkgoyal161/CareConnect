/**
 * ============================================================================
 * PRESCRIPTION SERVICE
 * ----------------------------------------------------------------------------
 * Connects to Spring Boot endpoints:
 * - GET    /prescriptions
 * - GET    /prescriptions/{id}
 * - POST   /prescriptions
 * - PUT    /prescriptions/{id}
 * - DELETE /prescriptions/{id}
 * ============================================================================
 */
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Prescription } from '../models/prescription.model';

@Injectable({
  providedIn: 'root'
})
export class PrescriptionService {
  private readonly apiUrl = 'http://localhost:8080/prescriptions';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Prescription[]> {
    return this.http.get<Prescription[]>(this.apiUrl);
  }

  getById(id: number): Observable<Prescription> {
    return this.http.get<Prescription>(`${this.apiUrl}/${id}`);
  }

  create(prescription: Prescription): Observable<Prescription> {
    return this.http.post<Prescription>(this.apiUrl, prescription);
  }

  update(id: number, prescription: Prescription): Observable<Prescription> {
    return this.http.put<Prescription>(`${this.apiUrl}/${id}`, prescription);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
