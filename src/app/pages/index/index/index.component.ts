import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NavbarComponent } from '../../../components/navbar/navbar/navbar.component';

import { CountUpModule } from 'ngx-countup';
import { PartnerComponent } from "../../../components/partner/partner.component";
import { AboutOneComponent } from "../../../components/about-one/about-one.component";
import { FeatureComponent } from "../../../components/feature/feature.component";

import { coursesData as coursesDataSource } from '../../../data/data';
import { CoursesOneComponent } from "../../../components/courses/courses-one/courses-one.component";
import { TeamComponent } from "../../../components/team/team.component";
import { BlogComponent } from "../../../components/blog/blog.component";
import { FooterComponent } from "../../../components/footer/footer.component";

import { CourseService } from '../../../services/course.service';

interface CoursesData{
    id: number;
    image: string;
    tag1: string;
    tag2: string;
    amount: number;
    lessons: number;
    students: number;
    title: string;
    desc: string;
    user: string;
    name: string;
}

@Component({
  selector: 'app-index',
  standalone: true,
  imports: [
    CommonModule,
    NavbarComponent,
    RouterLink,
    CountUpModule,
    PartnerComponent,
    AboutOneComponent,
    FeatureComponent,
    CoursesOneComponent,
    TeamComponent,
    BlogComponent,
    FooterComponent
],
  templateUrl: './index.component.html',
  styleUrl: './index.component.scss'
})
export class IndexComponent implements OnInit {

  private courseService = inject(CourseService);
  readonly coursesData = signal<any[]>([]);

  constructor() {}

  ngOnInit(): void {
    this.getCourses(1);
  }

  getCourses(page: number | string) {
    this.courseService.getCourses(page).subscribe({
      next: (res: any) => {
        if (res.success) {
          const courses = res.data.courses.slice(0, 6)
          this.coursesData.set(courses)
        }
      }
    })
  }
}
