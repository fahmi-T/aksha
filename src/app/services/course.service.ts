import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environments';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CourseService {
  private http = inject(HttpClient);
  readonly apiUrl = signal<string>(environment.apiUrl);

  // ==========================================
  // USER ENDPOINTS
  // ==========================================

  getEnrolledCourseList(page: number | string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl()}/user/course/list/${page}`);
  }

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
    return this.http.get<any>(`${this.apiUrl()}/user/course/list_all/${page}`, { params });
  }

  getCourseByID(id: string | number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl()}/user/course/view?id=${id}`);
  }

  getCourseViewByID(id: string | number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl()}/user/course/view_by_id?id=${id}`);
  }

  sessionComplete(session: SessionCompletePayload): Observable<any> {
    return this.http.post<any>(`${this.apiUrl()}/user/course/session_complete`, session);
  }

  submitQuiz(quizData: QuizResult): Observable<any> {
    return this.http.post<any>(`${this.apiUrl()}/user/course/quiz_complete`, quizData);
  }

  // ==========================================
  // ADMIN ENDPOINTS
  // ==========================================

  // --- Course CRUD ---
  createCourse(formData: FormData): Observable<any> {
    return this.http.post<any>(`${this.apiUrl()}/admin/course/create`, formData);
  }

  getAdminCourseList(page: number | string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl()}/admin/course/list/${page}`);
  }

  getAdminCourseById(id: string | number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl()}/admin/course/${id}`);
  }

  updateCourse(id: string | number, data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl()}/admin/course/update/${id}`, data);
  }

  // --- Tutor Assignment ---
  assignTutor(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl()}/admin/course/assign_tutor`, data);
  }

  removeTutor(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl()}/admin/course/remove_tutor`, data);
  }

  // --- Modules ---
  createModule(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl()}/admin/course/module/create`, data);
  }

  updateModule(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl()}/admin/course/module/update`, data);
  }

  deleteModule(id: string | number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl()}/admin/course/module/delete/${id}`);
  }

  fetchModules(courseId: string | number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl()}/admin/course/fetch_module/${courseId}`);
  }

  // --- Sessions ---
  createSession(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl()}/admin/course/session/create`, data);
  }

  updateSession(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl()}/admin/course/session/update`, data);
  }

  deleteSession(id: string | number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl()}/admin/course/session/delete/${id}`);
  }

  updateSessionOrder(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl()}/admin/course/update_order`, data);
  }

  // --- Intro ---
  createIntro(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl()}/admin/course/intro/create`, data);
  }

  deleteIntro(courseId: string | number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl()}/admin/course/intro/delete/${courseId}`);
  }

  // --- Module Quiz ---
  assignQuizToModule(data: { course_id: string|number, module_id: string|number, quiz_id: string|number }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl()}/admin/course/assign_quiz`, data);
  }

  getModuleQuiz(id: string | number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl()}/admin/course/module_quiz/${id}`);
  }

  deleteModuleQuiz(id: string | number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl()}/admin/course/module_quiz/${id}`);
  }
}

export interface Filter {
  category_id?: string | number;
  search?: string;
  status?: any;
}

export interface SessionCompletePayload {
  course_id: string | number;
  module_id: string | number;
  session_id: string | number;
}

export interface QuizResult {
  course_id: string | number;
  module_id: string | number;
  quiz_id: string | number;
  answers: QuizAnswer[];
}

export interface QuizAnswer {
  question_id: string | number;
  option_id: string | number;
}
