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

    institution = signal<Institution | null>(null);
    categories = signal<InstitutionCategory[]>([]);
    courses = signal<any[]>([]);
    filteredCourses = signal<any[]>([]);
    tutors = signal<Tutor[]>([]);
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

        const inst = this.institutionService.getInstitutionById(id);
        if (!inst) {
            this.router.navigate(['/institutions']);
            return;
        }

        this.institution.set(inst);
        this.categories.set(this.institutionService.getCategoriesByInstitution(id));
        this.tutors.set(this.institutionService.getAllTutors());

        this.loadCourses();
        this.loadEvents();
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
                    this.events.set(res.data?.events || []);
                }
            },
        });
    }

    selectCategory(categoryId: number): void {
        if (this.selectedCategoryId() === categoryId) {
            // Deselect — show all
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