import { Injectable, signal } from '@angular/core';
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