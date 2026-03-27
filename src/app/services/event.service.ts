import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environments';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class EventService {

  private http = inject(HttpClient);
  readonly baseUrl = signal<string>(environment.apiUrl);

  /**
   * Get all public events (used on institution detail page)
   */
  getEvents(page: string | number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl()}/events/list/${page}`);
  }

  /**
   * Get event detail by ID
   */
  getEventByID(id: string | number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl()}/events/view/${id}`);
  }

  /**
   * Get only the events belonging to courses the student is enrolled in.
   * Requires authentication (token sent via HTTP interceptor).
   * Used on the /events navbar page.
   */
  getEnrolledEvents(page: string | number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl()}/events/enrolled_list/${page}`);
  }
}