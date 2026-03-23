import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { NavbarComponent } from "../../../components/navbar/navbar/navbar.component";
import { RouterLink } from '@angular/router';
import { NewsletterComponent } from "../../../components/newsletter/newsletter.component";
import { coursesData as coursesDataSource } from '../../../data/data';
import { CoursesTwoComponent } from "../../../components/courses/courses-two/courses-two.component";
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
  selector: 'app-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    NavbarComponent,
    NewsletterComponent,
    CoursesTwoComponent,
    FooterComponent
],
  templateUrl: './list.component.html',
  styleUrl: './list.component.scss'
})
export class ListComponent {
  readonly coursesData = signal<CoursesData[]>(coursesDataSource);
}
