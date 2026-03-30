import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NavbarComponent } from '../../../components/navbar/navbar/navbar.component';
import { BlogComponent } from '../../../components/blog/blog.component';
import { FooterComponent } from '../../../components/footer/footer.component';
import { CourseService } from '../../../services/course.service';
import { InstitutionService } from '../../../services/institution.service';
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
  topInstitutions = signal<Institution[]>([]);

  // Featured courses from API (first 6)
  featuredCourses = signal<any[]>([]);

  // Featured tutors from mock data
  featuredTutors = signal<Tutor[]>([]);

  ngOnInit(): void {
    const sorted = this.institutionService.getInstitutions()
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name))
      .slice(0, 3);
    this.topInstitutions.set(sorted);

    // All tutors as featured
    this.featuredTutors.set(this.institutionService.getAllTutors());

    // Load featured courses
    this.courseService.getCourses(1).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.featuredCourses.set((res.data.courses || []).slice(0, 6));
        }
      },
    });
  }
}