import { Component, signal } from '@angular/core';
import { NavbarComponent } from "../../../components/navbar/navbar/navbar.component";
import { RouterLink } from '@angular/router';
import { NewsletterComponent } from "../../../components/newsletter/newsletter.component";
import { FooterComponent } from "../../../components/footer/footer.component";
import { ScrollToTopComponent } from "../../../components/scroll-to-top/scroll-to-top.component";
import { coursesData as allCourses } from '../../../data/data';
import { CommonModule } from '@angular/common';
import { CoursesSidebarComponent } from "../../../components/courses/courses-sidebar/courses-sidebar.component";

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
  selector: 'app-grid-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    NavbarComponent,
    RouterLink,
    NewsletterComponent,
    FooterComponent,
    ScrollToTopComponent,
    CoursesSidebarComponent
],
  templateUrl: './grid-sidebar.component.html',
  styleUrl: './grid-sidebar.component.scss'
})
export class GridSidebarComponent {
  readonly courses = signal<CoursesData[]>(allCourses);
}
