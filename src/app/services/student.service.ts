import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environments';

@Injectable({
  providedIn: 'root'
})
export class StudentService {
  private http = inject(HttpClient);
  readonly baseUrl = signal(`${environment.apiUrl}/admin/student`);

  // --- Student CRUD ---

  createStudent(formData: FormData): Observable<any> {
    return this.http.post<any>(`${this.baseUrl()}/create`, formData);
  }

  getStudentList(page: number | string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl()}/list/${page}`);
  }

  getStudentById(id: string | number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl()}/${id}`);
  }

  updateStudent(id: string | number, data: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl()}/update/${id}`, data);
  }

  deleteStudent(id: string | number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl()}/delete/${id}`);
  }

  // --- Course & Material Assignments ---

  assignCourseOrMaterial(data: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl()}/assign`, data);
  }

  deleteStudentCourse(data: any): Observable<any> {
    // Some backends expect body in DELETE requests
    return this.http.request<any>('delete', `${this.baseUrl()}/course/delete`, { body: data });
  }

  deleteStudentMaterial(data: any): Observable<any> {
    return this.http.request<any>('delete', `${this.baseUrl()}/material/delete`, { body: data });
  }

  updateExpiry(data: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl()}/expiry/update`, data);
  }
}
