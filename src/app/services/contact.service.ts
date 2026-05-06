import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environments';

@Injectable({
  providedIn: 'root'
})
export class ContactService {
  private http = inject(HttpClient);
  readonly apiUrl = signal<string>(environment.apiUrl);

  // ==========================================
  // USER ENDPOINTS
  // ==========================================

  createContact(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl()}/user/contact/create`, data);
  }

  // ==========================================
  // ADMIN ENDPOINTS
  // ==========================================

  getAdminContactList(page: number | string = 1, search?: string): Observable<any> {
    let params = new HttpParams();
    if (search?.trim()) {
      params = params.set('search', search.trim());
    }
    return this.http.get<any>(`${this.apiUrl()}/admin/contact/list/${page}`, { params });
  }

  deleteContact(id: string | number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl()}/admin/contact/delete/${id}`);
  }
}
