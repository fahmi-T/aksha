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
    readonly baseUrl = signal<string>(environment.apiUrl);

    getInstitutionList(page: number | string = 1, search = ''): Observable<InstitutionListResponse> {
        const params = new HttpParams().set('search', search.trim());

        return this.http.get<InstitutionListResponse>(`${this.baseUrl()}/institution/list/${page}`, { params });
    }

    getTutorList(page: number | string = 1, institutionId: string | number = '', search = ''): Observable<TutorListResponse> {
        let params = new HttpParams()
            .set('institution_id', String(institutionId))
            .set('search', search.trim());

        return this.http.get<TutorListResponse>(`${this.baseUrl()}/institution/tutors/${page}`, { params });
    }

    // ── Institutions ──────────────────────────────────────
    getInstitutions(): Institution[] {
        return INSTITUTIONS;
    }

    getInstitutionById(id: number): Institution | undefined {
        return INSTITUTIONS.find(i => i.id === id);
    }

    // ── Categories ────────────────────────────────────────
    getCategoriesByInstitution(institutionId: number): InstitutionCategory[] {
        const inst = this.getInstitutionById(institutionId);
        if (!inst) return [];
        // Deduplicate by id within this institution
        const seen = new Set<number>();
        return INSTITUTION_CATEGORIES.filter(c => {
            if (inst.categoryIds.includes(c.id) && c.institutionId === institutionId && !seen.has(c.id)) {
                seen.add(c.id);
                return true;
            }
            return false;
        });
    }

    // ── Tutors ────────────────────────────────────────────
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
