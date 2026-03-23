import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environments';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})

export class CategoryService {

  private http = inject(HttpClient);
  readonly baseUrl = signal<string>(environment.apiUrl);

  /**
   * get category list
   * also we can search category using string
   * @param page 
   * @param search 
   * @returns 
   */
  getCategories(page: number | string, search?: string): Observable<any> {

    let params = new HttpParams();

    if (search?.trim()) {
      params = params.set('search', search.trim());
    }
    
    return this.http.get<any>(`${this.baseUrl()}/category/list/${page}`, { params })
  }
  
}
