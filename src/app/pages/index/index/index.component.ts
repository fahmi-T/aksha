import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NavbarComponent } from '../../../components/navbar/navbar/navbar.component';
import { BlogComponent } from '../../../components/blog/blog.component';
import { FooterComponent } from '../../../components/footer/footer.component';
import { CourseService } from '../../../services/course.service';
import { InstitutionApiItem, InstitutionService, TutorApiItem } from '../../../services/institution.service';
import { Institution, Tutor } from '../../../data/institution-data';

@Component({
  selector: 'app-index',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    NavbarComponent,
    BlogComponent,
    FooterComponent,
  ],
  templateUrl: './index.component.html',
  styleUrl: './index.component.scss',
})
export class IndexComponent implements OnInit {

  private courseService = inject(CourseService);
  private institutionService = inject(InstitutionService);

  // Top 3 institutions sorted alphabetically
  topInstitutions = signal<InstitutionCard[]>([]);

  // Featured courses from API (first 6)
  featuredCourses = signal<any[]>([]);

  // Featured tutors from API
  featuredTutors = signal<TutorCard[]>([]);

  ngOnInit(): void {
    this.loadTopInstitutions();
    this.loadFeaturedTutors();

    // Load featured courses
    this.courseService.getCourses(1).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.featuredCourses.set((res.data.courses || []).slice(0, 6));
        }
      },
    });
  }

  private loadFeaturedTutors(): void {
    this.institutionService.getTutorList(1, '', '').subscribe({
      next: (res) => {
        if (res.success) {
          this.featuredTutors.set((res.data.tutors || []).map(item => this.mapTutor(item)));
        }
      },
      error: () => {
        this.featuredTutors.set(this.institutionService.getAllTutors());
      },
    });
  }

  private loadTopInstitutions(): void {
    this.institutionService.getInstitutionList(1, '').subscribe({
      next: (res) => {
        if (res.success) {
          this.topInstitutions.set((res.data.institutions || []).map(item => this.mapInstitution(item)));
        }
      },
      error: () => {
        const sorted = this.institutionService.getInstitutions()
          .slice()
          .sort((a, b) => a.name.localeCompare(b.name))
          .slice(0, 3);
        this.topInstitutions.set(sorted);
      },
    });
  }

  private mapInstitution(item: InstitutionApiItem): InstitutionCard {
    return {
      id: item.id,
      name: item.name,
      logo: 'assets/images/team/1.jpg',
      banner: 'assets/images/course/1.jpg',
      description: item.code,
      location: item.address || 'Location not available',
      studentCount: Number(item.enrolled_student_count) || 0,
      courseCount: Number(item.course_count) || 0,
      categoryIds: [],
    };
  }

  private mapTutor(item: TutorApiItem): TutorCard {
    const courseCount = Number(item.course_count) || 0;

    return {
      id: item.id,
      name: item.name,
      avatar: 'assets/images/team/1.jpg',
      designation: item.institution_name || 'Tutor',
      courseIds: Array.from({ length: courseCount }, (_, index) => index + 1),
      rating: 0,
      students: Number(item.enrolled_student_count) || 0,
    };
  }
}

type InstitutionCard = Omit<Institution, 'id'> & {
  id: string | number;
};

type TutorCard = Omit<Tutor, 'id'> & {
  id: string | number;
};
