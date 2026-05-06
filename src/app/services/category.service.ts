import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environments';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private http = inject(HttpClient);
  
  // Both admin and user endpoints exist, so we use the base apiUrl
  readonly apiUrl = signal<string>(environment.apiUrl);

  // --- User Category Endpoints ---

  /**
   * get category list for users
   * @param page 
   * @param search 
   * @returns 
   */
  getCategories(page: number | string, search?: string): Observable<any> {
    let params = new HttpParams();
    if (search?.trim()) {
      params = params.set('search', search.trim());
    }
    return this.http.get<any>(`${this.apiUrl()}/user/category/list/${page}`, { params });
  }

  // --- Admin Category Endpoints ---

  getAdminCategories(page: number | string, search?: string): Observable<any> {
    let params = new HttpParams();
    if (search?.trim()) {
      params = params.set('search', search.trim());
    }
    return this.http.get<any>(`${this.apiUrl()}/admin/category/list/${page}`, { params });
  }

  createCategory(formData: FormData): Observable<any> {
    return this.http.post<any>(`${this.apiUrl()}/admin/category/create`, formData);
  }

  updateCategory(id: string | number, formData: FormData): Observable<any> {
    return this.http.post<any>(`${this.apiUrl()}/admin/category/update/${id}`, formData);
  }

  deleteCategory(id: string | number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl()}/admin/category/delete/${id}`);
  }
}
