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
   * 
   * @param page 
   * @returns 
   */
  getEvents(page: string | number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl()}/events/list/${page}`)
  }

  /**
   * 
   * @param id 
   * @returns 
   */
  getEventByID(id: string | number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl()}/events/view/${id}`)
  }

  
}
