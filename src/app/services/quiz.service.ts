import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environments';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class QuizService {
  protected readonly http = inject(HttpClient);
  protected readonly baseUrl = signal(environment.apiUrl);


  getlQuizList(page: number | string, filter?: any): Observable<any> {
    let params = new HttpParams();

    if (filter) {
      const { search, course_id, status } = filter;

      if (search?.trim()) {
        params = params.set('search', search.trim());
      }

      if (course_id != null) {
        params = params.set('course_id', String(course_id));
      }

      if (status != null) {
        params = params.set('status', String(status));
      }
    }
    return this.http.get<any>(`${this.baseUrl()}/quiz/list/${page}`, {params})
  }

  getQuizByID(id: string | number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl()}/quiz/view_by_id?quizId=${id}`)
  }

  getQuizResults(id: string | number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl()}/quiz/result?quizId=${id}`)
  }
  
}
