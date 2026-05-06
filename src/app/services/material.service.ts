import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environments';

@Injectable({
  providedIn: 'root'
})
export class MaterialService {
  private http = inject(HttpClient);
  readonly baseUrl = signal(`${environment.apiUrl}/admin/material`);

  createMaterial(formData: FormData): Observable<any> {
    return this.http.post<any>(`${this.baseUrl()}/create`, formData);
  }

  getMaterialList(page: number | string = 1, filter?: any): Observable<any> {
    let params = new HttpParams();
    if (filter) {
      if (filter.course_id) params = params.set('course_id', filter.course_id);
      if (filter.search) params = params.set('search', filter.search);
      if (filter.status) params = params.set('status', filter.status);
    }
    return this.http.get<any>(`${this.baseUrl()}/list/${page}`, { params });
  }

  updateMaterial(id: string | number, formData: FormData): Observable<any> {
    return this.http.post<any>(`${this.baseUrl()}/update/${id}`, formData);
  }

  deleteMaterial(id: string | number): Observable<any> {
    // Note: The provided postman collection uses POST for delete here
    return this.http.post<any>(`${this.baseUrl()}/delete`, { id });
  }
}
