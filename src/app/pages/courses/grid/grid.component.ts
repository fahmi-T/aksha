import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NavbarComponent } from "../../../components/navbar/navbar/navbar.component";
import { coursesData as coursesDataSource } from '../../../data/data';
import { CoursesOneComponent } from "../../../components/courses/courses-one/courses-one.component";
import { NewsletterComponent } from "../../../components/newsletter/newsletter.component";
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
  selector: 'app-grid',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    NavbarComponent,
    CoursesOneComponent,
    NewsletterComponent,
    FooterComponent
],
  templateUrl: './grid.component.html',
  styleUrl: './grid.component.scss'
})
export class GridComponent {
  readonly coursesData = signal<CoursesData[]>(coursesDataSource.slice(0,9));
}
