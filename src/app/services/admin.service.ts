import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environments';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private http = inject(HttpClient);
  readonly baseUrl = signal(`${environment.apiUrl}/admin`);

  // --- Admin User Management ---

  createAdmin(data: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl()}/create_admin`, data);
  }

  getAdminList(page: number = 1, type: string = ''): Observable<any> {
    // type: INSTITUTION/TUTOR/ADMIN
    const query = type ? `?type=${type}` : '';
    return this.http.get<any>(`${this.baseUrl()}/list/${page}${query}`);
  }

  getAdminById(id: string | number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl()}/admin-view/${id}`);
  }

  deleteAdmin(id: string | number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl()}/delete/${id}`);
  }

  // --- General User Management via Admin ---

  getUserList(page: number = 1): Observable<any> {
    return this.http.get<any>(`${this.baseUrl()}/user-list/${page}`);
  }
}
