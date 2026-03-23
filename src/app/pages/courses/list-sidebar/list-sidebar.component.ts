import { Component, signal } from '@angular/core';
import { NavbarComponent } from "../../../components/navbar/navbar/navbar.component";
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NewsletterComponent } from "../../../components/newsletter/newsletter.component";
import { CoursesSidebarComponent } from "../../../components/courses/courses-sidebar/courses-sidebar.component";
import { coursesData as allCourses } from '../../../data/data';
import { FooterComponent } from "../../../components/footer/footer.component";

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
  selector: 'app-list-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    NavbarComponent,
    RouterLink,
    NewsletterComponent,
    CoursesSidebarComponent,
    FooterComponent
],
  templateUrl: './list-sidebar.component.html',
  styleUrl: './list-sidebar.component.scss'
})
export class ListSidebarComponent {
  readonly courses = signal<CoursesData[]>(allCourses);
}
