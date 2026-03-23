import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { CourseService } from '../services/course.service';
import { map } from 'rxjs';

export const coursesGuard: CanMatchFn = () => {
  const courseService = inject(CourseService);
  const router = inject(Router);

   return courseService.getEnrolledCourseList(1).pipe(
    map(res => {
      const hasCourses = res.success && res.data?.courses?.length > 0;

      if (!hasCourses) router.navigate(['/courses-lists']);
      return hasCourses;
    })
  );
};
