import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environments';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class EventService {
  private http = inject(HttpClient);
  readonly apiUrl = signal<string>(environment.apiUrl);

  // ==========================================
  // USER ENDPOINTS
  // ==========================================

  /**
   * Get all public events (used on institution detail page)
   */
  getEvents(page: string | number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl()}/user/events/list/${page}`);
  }

  /**
   * Get event detail by ID
   */
  getEventByID(id: string | number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl()}/user/events/view/${id}`);
  }

  /**
   * Get only the events belonging to courses the student is enrolled in.
   * Requires authentication (token sent via HTTP interceptor).
   * Used on the /events navbar page.
   */
  getEnrolledEvents(page: string | number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl()}/user/events/enrolled_list/${page}`);
  }

  // ==========================================
  // ADMIN ENDPOINTS
  // ==========================================

  createEvent(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl()}/admin/events/create`, data);
  }

  getAdminEventList(page: string | number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl()}/admin/events/list/${page}`);
  }

  updateEvent(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl()}/admin/events/update`, data);
  }
}
