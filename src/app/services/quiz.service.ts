import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environments';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class QuizService {
  protected readonly http = inject(HttpClient);
  protected readonly apiUrl = signal(`${environment.apiUrl}`);

  // ==========================================
  // USER ENDPOINTS
  // ==========================================

  getQuizList(page: number | string, filter?: any): Observable<any> {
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
    return this.http.get<any>(`${this.apiUrl()}/user/quiz/list/${page}`, {params});
  }

  getQuizByID(id: string | number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl()}/user/quiz/view_by_id?quizId=${id}`);
  }

  getQuestionList(quizId: string | number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl()}/user/quiz/question_list?quizId=${quizId}`);
  }

  getQuizResults(id: string | number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl()}/user/quiz/result?quizId=${id}`);
  }

  // ==========================================
  // ADMIN ENDPOINTS
  // ==========================================

  // --- Quiz Management ---

  createQuiz(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl()}/admin/quiz/create`, data);
  }

  editQuiz(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl()}/admin/quiz/edit`, data);
  }

  deleteQuiz(id: string | number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl()}/admin/quiz/delete_quiz/${id}`);
  }

  getAdminQuizList(page: number | string, type?: string): Observable<any> {
    let params = new HttpParams();
    if (type) {
      params = params.set('type', type);
    }
    return this.http.get<any>(`${this.apiUrl()}/admin/quiz/list/${page}`, { params });
  }

  // --- Question Management ---

  addQuestions(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl()}/admin/quiz/add_questions`, data);
  }

  editQuestion(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl()}/admin/quiz/edit_question`, data);
  }

  deleteQuestion(id: string | number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl()}/admin/quiz/delete_question/${id}`);
  }

  getAdminQuestionList(page: number | string, quizId: string | number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl()}/admin/quiz/list_question/${page}?quizId=${quizId}`);
  }
}
