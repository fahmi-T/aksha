import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NavbarComponent } from '../../../components/navbar/navbar/navbar.component';
import { FooterComponent } from '../../../components/footer/footer.component';
import { InstitutionService } from '../../../services/institution.service';
import { CourseService } from '../../../services/course.service';
import { EventService } from '../../../services/event.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Institution, InstitutionCategory, Tutor } from '../../../data/institution-data';
import { environment } from '../../../../environments/environments';

@Component({
    selector: 'app-institution-detail',
    standalone: true,
    imports: [CommonModule, RouterLink, NavbarComponent, FooterComponent],
    templateUrl: './institution-detail.component.html',
    styleUrl: './institution-detail.component.scss',
})
export class InstitutionDetailComponent implements OnInit {
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private institutionService = inject(InstitutionService);
    private courseService = inject(CourseService);
    private eventService = inject(EventService);
    private sanitizer = inject(DomSanitizer);

    institution = signal<any | null>(null);
    categories = signal<any[]>([]);
    courses = signal<any[]>([]);
    filteredCourses = signal<any[]>([]);
    tutors = signal<any[]>([]);
    events = signal<any[]>([]);

    selectedCategoryId = signal<number | null>(null);
    activeTab = signal<'courses' | 'tutors' | 'events'>('courses');
    isLoadingCourses = signal(false);

    ngOnInit(): void {
        const id = Number(this.route.snapshot.params['id']);
        if (!id) {
            this.router.navigate(['/institutions']);
            return;
        }

        this.loadInstitution(id);
        this.loadTutors(id);
        this.loadCourses();
        this.loadEvents();
    }

    private loadInstitution(id: number): void {
        this.institutionService.getInstitutionView(id).subscribe({
            next: (res: any) => {
                if (res.success) {
                    const raw = res.data?.institution || res.data;
                    this.institution.set(this.mapInstitution(raw));

                    const categories = raw?.categories || res.data?.categories || [];
                    if (categories.length > 0) {
                        this.categories.set(categories.map((cat: any) => ({
                            id: Number(cat.id) || cat.id,
                            name: cat.category_title || cat.name || 'Category',
                            icon: cat.icon || 'iconoir-learning',
                            courseCount: Number(cat.course_count) || 0,
                        })));
                    }

                    const courses = raw?.courses || res.data?.courses || [];
                    if (courses.length > 0) {
                        this.courses.set(courses);
                        this.filteredCourses.set(courses);
                    }

                    const tutors = raw?.tutors || res.data?.tutors || [];
                    if (tutors.length > 0) {
                        this.tutors.set(tutors.map((item: any) => this.mapTutor(item)));
                    }

                    const events = raw?.events || res.data?.events || res.data?.event_list || [];
                    if (events.length > 0) {
                        this.events.set(events.map((item: any) => this.mapEvent(item)));
                    }
                    return;
                }
                this.loadMockInstitution(id);
            },
            error: () => this.loadMockInstitution(id),
        });
    }

    private loadMockInstitution(id: number): void {
        const inst = this.institutionService.getInstitutionById(id);
        if (!inst) {
            this.router.navigate(['/institutions']);
            return;
        }

        this.institution.set(inst);
        this.categories.set(this.institutionService.getCategoriesByInstitution(id));
        this.tutors.set(this.institutionService.getAllTutors());
    }

    private loadTutors(institutionId: number): void {
        this.institutionService.getTutorList(1, institutionId).subscribe({
            next: (res: any) => {
                if (res.success) {
                    this.tutors.set((res.data?.tutors || []).map((item: any) => this.mapTutor(item)));
                }
            },
        });
    }

    private loadCourses(categoryId?: number | string): void {
        this.isLoadingCourses.set(true);
        const filter = categoryId ? { category_id: categoryId } : undefined;

        this.courseService.getCourses(1, filter).subscribe({
            next: (res: any) => {
                if (res.success) {
                    const data = res.data.courses || [];
                    this.courses.set(data);
                    this.filteredCourses.set(data);
                }
                this.isLoadingCourses.set(false);
            },
            error: () => this.isLoadingCourses.set(false),
        });
    }

    private loadEvents(): void {
        this.eventService.getEvents(1).subscribe({
            next: (res: any) => {
                if (res.success) {
                    this.events.set((res.data?.events || res.data?.event_list || []).map((item: any) => this.mapEvent(item)));
                }
            },
        });
    }

    selectCategory(categoryId: number): void {
        if (categoryId === 0 || this.selectedCategoryId() === categoryId) {
            this.selectedCategoryId.set(null);
            this.loadCourses();
        } else {
            this.selectedCategoryId.set(categoryId);
            this.loadCourses(categoryId);
        }
        this.activeTab.set('courses');
    }

    setTab(tab: 'courses' | 'tutors' | 'events'): void {
        this.activeTab.set(tab);
    }

    getSessions(course: any): number {
        return (
            course.modules?.reduce(
                (total: number, m: any) => total + (m.sessions?.length || 0),
                0
            ) || 0
        );
    }

    getInstitutionImageUrl(imagePath?: string | null): string {
        if (!imagePath) return '';
        const trimmedPath = imagePath.trim();
        if (!trimmedPath) return '';
        if (/^(https?:)?\/\//i.test(trimmedPath) || trimmedPath.startsWith('assets/')) return trimmedPath;

        const apiOrigin = new URL(environment.apiUrl).origin;
        return `${apiOrigin}${trimmedPath.startsWith('/') ? '' : '/'}${trimmedPath}`;
    }

    private mapInstitution(item: any): any {
        const image = this.getInstitutionImageUrl(item?.institution_img || item?.img || item?.logo);
        return {
            id: item?.id,
            name: item?.name || 'Institution',
            logo: image || 'assets/images/team/1.jpg',
            banner: image || 'assets/images/course/1.jpg',
            description: item?.description || item?.code || '',
            location: item?.address || item?.location || 'Location not available',
            studentCount: Number(item?.enrolled_student_count || item?.studentCount) || 0,
            courseCount: Number(item?.course_count || item?.courseCount) || 0,
            categoryIds: item?.categoryIds || [],
        };
    }

    private mapTutor(item: any): any {
        return {
            id: item.id,
            name: item.name || 'Tutor',
            avatar: item.avatar || item.img || 'assets/images/team/1.jpg',
            designation: item.designation || item.institution_name || 'Tutor',
            courseIds: item.courseIds || [],
            rating: Number(item.rating) || 0,
            students: Number(item.enrolled_student_count || item.students) || 0,
            courseCount: Number(item.course_count) || 0,
        };
    }

    private mapEvent(item: any): any {
        return {
            ...item,
            title: item.title || item.name,
            img: item.img || item.course?.img || 'assets/images/course/1.jpg',
            description: item.description || item.course?.description || item.course?.overview || '',
            start_date: item.start_date || item.date,
        };
    }

    getYoutubeEmbedUrl(url: string): SafeResourceUrl {
        let videoId = '';
        if (url.includes('youtu.be')) {
            videoId = url.split('youtu.be/')[1]?.split('?')[0] || '';
        } else if (url.includes('v=')) {
            videoId = url.split('v=')[1]?.split('&')[0] || '';
        }
        return this.sanitizer.bypassSecurityTrustResourceUrl(
            `https://www.youtube.com/embed/${videoId}`
        );
    }
}
