import { CommonModule } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { NavbarComponent } from "../../../components/navbar/navbar/navbar.component";
import { ActivatedRoute, RouterLink } from '@angular/router';
import { coursesData as coursesDataSource } from '../../../data/data';
import { CoursesOneComponent } from "../../../components/courses/courses-one/courses-one.component";
import { VideoModalComponent } from "../../../components/video-modal/video-modal.component";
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
  selector: 'app-course-detail-two',
  standalone: true,
  imports: [
    CommonModule,
    NavbarComponent,
    RouterLink,
    CoursesOneComponent,
    VideoModalComponent,
    FooterComponent
],
  templateUrl: './course-detail-two.component.html',
  styleUrl: './course-detail-two.component.scss'
})
export class CourseDetailTwoComponent {
  readonly coursesData = signal<CoursesData[]>([]);
  readonly recentCourses = computed(() => this.coursesData().slice(0, 3));
  readonly course = signal<CoursesData | undefined>(undefined);

  constructor(private router:ActivatedRoute){
    const id = Number(this.router.snapshot.params['id']);
    this.course.set(this.coursesData().find((item)=>item.id === id));
  }
}
