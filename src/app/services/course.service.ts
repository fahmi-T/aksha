import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environments';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CourseService {
  
  private http = inject(HttpClient);
  readonly baseUrl = signal<string>(environment.apiUrl);

  /**
   * get enrolles course list
   * @param page 
   * @returns 
   */
  getEnrolledCourseList(page: number| string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl()}/course/list/${page}`)
  }

  /**
   * get all course list without authenticate
   * and we can filter courses by category id
   * search and status
   * @param page 
   * @param filter 
   * @returns 
   */
  getCourses(page: number | string, filter?: Filter): Observable<any> {
    let params = new HttpParams();

    if (filter) {
      const { search, category_id, status } = filter;

      if (search?.trim()) {
        params = params.set('search', search.trim());
      }

      if (category_id != null) {
        params = params.set('category_id', String(category_id));
      }

      if (status != null) {
        params = params.set('status', String(status));
      }
    }

    return this.http.get<any>(`${this.baseUrl()}/course/list_all/${page}`,{ params });
  }

  /**
   * view course details without authenticate
   * @param id 
   * @returns 
   */
  getCourseByID(id: string | number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl()}/course/view?id=${id}`)
  }

  /**
   * view course details with authenticate
   * and enrolled
   * @param id 
   * @returns 
   */
  getCourseViewByID(id: string | number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl()}/course/view_by_id?id=${id}`)
  }

  sessionComplete(session: SessionCompletePayload): Observable<any> {
    const token = typeof localStorage !== 'undefined' ? localStorage.getItem('token') : null;
    let headers = new HttpHeaders({ 'Content-Type': 'text/plain' });

    if (token) {
      headers = headers.set('api_key', token);
    }

    return this.http.post<any>(
      `${this.baseUrl()}/course/session_complete`,
      JSON.stringify({ session_id: session.session_id }),
      { headers }
    )
  }

  submitQuiz(quizData: QuizResult): Observable<any> {
    return this.http.post<any>(`${this.baseUrl()}/course/quiz_complete`, quizData)
  }
}

export interface Filter {
  category_id?: string | number;
  search?: string;
  status?: any;
}

export interface SessionCompletePayload {
  session_id: string | number;
}

export interface QuizResult {
    course_id: string | number;
    module_id: string | number;
    quiz_id: string | number;
    answers: QuizAnswer[]
  }

  export interface QuizAnswer {
    question_id: string | number;
    option_id: string | number;
  }
