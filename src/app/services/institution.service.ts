import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environments';
import {
    INSTITUTIONS,
    INSTITUTION_CATEGORIES,
    TUTORS,
    Institution,
    InstitutionCategory,
    Tutor,
} from '../data/institution-data';

@Injectable({ providedIn: 'root' })
export class InstitutionService {
    private http = inject(HttpClient);
    readonly apiUrl = signal<string>(environment.apiUrl);

    // ==========================================
    // USER ENDPOINTS
    // ==========================================

    getInstitutionList(page: number | string = 1, search = ''): Observable<InstitutionListResponse> {
        const params = new HttpParams().set('search', search.trim());
        return this.http.get<InstitutionListResponse>(`${this.apiUrl()}/user/institution/list/${page}`, { params });
    }

    getInstitutionView(id: string | number): Observable<any> {
        return this.http.get<any>(`${this.apiUrl()}/user/institution/view/${id}`);
    }

    getTutorList(page: number | string = 1, institutionId: string | number = '', search = ''): Observable<TutorListResponse> {
        let params = new HttpParams()
            .set('institution_id', String(institutionId))
            .set('search', search.trim());
        return this.http.get<TutorListResponse>(`${this.apiUrl()}/user/institution/tutors/${page}`, { params });
    }

    // ==========================================
    // ADMIN ENDPOINTS
    // ==========================================

    createInstitution(data: any): Observable<any> {
        return this.http.post<any>(`${this.apiUrl()}/admin/institution/create`, data);
    }

    getAdminInstitutionList(page: number | string = 1): Observable<any> {
        return this.http.get<any>(`${this.apiUrl()}/admin/institution/list/${page}`);
    }

    getAdminInstitutionView(id: string | number): Observable<any> {
        return this.http.get<any>(`${this.apiUrl()}/admin/institution/view/${id}`);
    }

    updateInstitution(id: string | number, data: any): Observable<any> {
        return this.http.post<any>(`${this.apiUrl()}/admin/institution/update/${id}`, data);
    }

    deleteInstitution(id: string | number): Observable<any> {
        return this.http.delete<any>(`${this.apiUrl()}/admin/institution/delete/${id}`);
    }

    // ── Local Mock Data Methods ────────────────────────────
    getInstitutions(): Institution[] {
        return INSTITUTIONS;
    }

    getInstitutionById(id: number): Institution | undefined {
        return INSTITUTIONS.find(i => i.id === id);
    }

    getCategoriesByInstitution(institutionId: number): InstitutionCategory[] {
        const inst = this.getInstitutionById(institutionId);
        if (!inst) return [];
        const seen = new Set<number>();
        return INSTITUTION_CATEGORIES.filter(c => {
            if (inst.categoryIds.includes(c.id) && c.institutionId === institutionId && !seen.has(c.id)) {
                seen.add(c.id);
                return true;
            }
            return false;
        });
    }

    getTutorsByCourseId(courseId: number): Tutor[] {
        return TUTORS.filter(t => t.courseIds.includes(courseId));
    }

    getAllTutors(): Tutor[] {
        return TUTORS;
    }
}

export interface InstitutionListResponse {
    success: boolean;
    message: string;
    data: {
        institutions: InstitutionApiItem[];
        total_count: number;
        limit: number;
    };
}

export interface InstitutionApiItem {
    id: string;
    name: string;
    code: string;
    email: string;
    phone: string;
    address: string;
    institution_img?: string | null;
    createdAt: string;
    course_count: string;
    enrolled_student_count: string;
}

export interface TutorListResponse {
    success: boolean;
    message: string;
    data: {
        tutors: TutorApiItem[];
        total_count: number;
        limit: number;
    };
}

export interface TutorApiItem {
    id: string;
    name: string;
    phone_no: string;
    gender: string;
    createdAt: string;
    institution_id: string;
    institution_name: string;
    course_count: string;
    enrolled_student_count: string;
}
