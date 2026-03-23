import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop'; // Optional, for cleaner conversion
import { NavbarComponent } from '../../../components/navbar/navbar/navbar.component';
import { AuthService } from '../../../services/auth.service';
import { QuizService } from '../../../services/quiz.service';
import { CourseService } from '../../../services/course.service';
import { DatePipe } from '@angular/common'; // Add this to imports if using pipe in template

interface Course {
  id: number | string;
  name: string;
  instructor: string;
  startDate: string;
}

interface QuizResult {
  id: string;
  quiz: {
    id: string;
    title: string;
  };
  score: number;
  total_questions: number;
  percentage: number;
  updatedAt: string; // ISO date
  formattedDate: string;
}

@Component({
  selector: 'app-profile',
  standalone: true, // Assuming standalone (common in Angular 20)
  imports: [
    CommonModule,
    NavbarComponent,
    // DatePipe // If you use date pipe in template
  ],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss',
})
export class ProfileComponent implements OnInit {

  private readonly authService = inject(AuthService);
  private readonly quizService = inject(QuizService);
  private readonly courseService = inject(CourseService);

  fullName = signal<string>('');
  email = signal<string>('');
  phone = signal<string>('');
  avatarUrl = signal<string>('');
  studId = signal<string>('');

  courses = signal<Course[]>([]);
  quizResults = signal<QuizResult[]>([]);

  page = signal<number>(1);

  ngOnInit(): void {
    this.getUserProfile();
    this.getEnrolledCourses();
  }

  getUserProfile() {
    this.authService.getProfile().subscribe({
      next: (res: any) => {
        if (res.success) {
          this.fullName.set(res.data.s_name);
          this.email.set(res.data.s_email);
          this.phone.set('+91 95678 34567');
          this.avatarUrl.set(this.getAvatarUrl(res.data.s_name));
          this.studId.set('STU-' + res.data.s_id.toString().padStart(5, '0'));
        }
      },
      error: (err) => console.error('Profile fetch error', err)
    });
  }

  getAvatarUrl(name: string): string {
    const [firstName = '', lastName = ''] = name.split(' ');
    return `https://ui-avatars.com/api/?name=${firstName}+${lastName}&size=128&background=random`;
  }

  getEnrolledCourses() {
    this.courseService.getEnrolledCourseList(this.page()).subscribe({
      next: (res: any) => {
        if (res.success) {
          const mappedCourses: Course[] = res.data.courses.map((course: any) => ({
            id: course.id,
            name: course.course_title,
            instructor: course.card_title,
            startDate: new Date(course.updatedAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
          }));
          this.courses.set(mappedCourses);

          // Clear previous results
          this.quizResults.set([]);

          // Fetch quiz results for each course
          mappedCourses.forEach(course => this.getCourseDetails(course.id));
        }
      },
      error: (err) => console.error('Enrolled courses error', err)
    });
  }

  getCourseDetails(courseId: number | string) {
    this.courseService.getCourseViewByID(courseId).subscribe({
      next: (res: any) => {
        if (res.success && res.data.modules) {
          res.data.modules.forEach((module: any) => {
            if (module.quiz?.id) {
              this.getUserQuizResults(module.quiz.id);
            }
          });
        }
      },
      error: (err) => console.error(`Course details error for ${courseId}`, err)
    });
  }

  getUserQuizResults(quizId: number | string) {
    this.quizService.getQuizResults(quizId).subscribe({
      next: (res: any) => {
        if (res.success && res.data) {
          const raw = res.data;

          const percentage = raw.total_questions > 0
            ? Math.round((raw.correct_answers || raw.score) / raw.total_questions * 100)
            : 0;

          const formattedDate = new Date(raw.updatedAt).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
          });

          const quizResult: QuizResult = {
            id: raw.id,
            quiz: {
              id: raw.quiz.id,
              title: raw.quiz.title || 'Untitled Quiz'
            },
            score: raw.score || raw.correct_answers,
            total_questions: raw.total_questions,
            percentage,
            updatedAt: raw.updatedAt,
            formattedDate
          };

          // Deduplicate and add (in case same quiz appears in multiple modules)
          this.quizResults.update(results => {
            const exists = results.some(r => r.id === quizResult.id);
            if (!exists) {
              return [...results, quizResult];
            }
            return results;
          });
        }
      },
      error: (err) => console.error(`Quiz results error for quiz ${quizId}`, err)
    });
  }

  completionRate() {
    const totalQuizzes = this.quizResults().length;
    if (totalQuizzes === 0) return 0;
    const completedQuizzes = this.quizResults().filter(q => q.score > 0).length;
    return Math.round((completedQuizzes / totalQuizzes) * 100);
  }

  // courseCompletionRate() {
  //   const totalCourses = this.courses().length;
  //   if (totalCourses === 0) return 0;
  //   const completedCourses = this.courses().filter(course =>
  //     this.quizResults().some(qr => qr.score > 0)
  //   ).length;
  //   return Math.round((completedCourses / totalCourses) * 100);
  // }
}