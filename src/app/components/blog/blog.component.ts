import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EventService } from '../../services/event.service';

interface EventData {
  id: string | number;
  image: string;
  tag: string;
  date: string;
  time: string;
  title: string;
  status: any;
  statusText: string;
  daysLeft: string;
  maxUser: number;
  registeredUsers: number;
  conductorName: string;
  courseTitle: string;
  joinLink: string;
}

@Component({
  selector: 'app-blog',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink
  ],
  templateUrl: './blog.component.html',
  styleUrl: './blog.component.scss'
})
export class BlogComponent implements OnInit {

  protected readonly eventService = inject(EventService);

  page = signal<number>(1);
  readonly blogData = signal<EventData[]>([]);

  ngOnInit(): void {
    this.getEvents(this.page());
  }

  getEvents(page: number | string) {
    this.eventService.getEvents(page).subscribe({
      next: (res: any) => {
        if (res.success) {
          const data: EventData[] = res.data.event_list
            .map((item: any) => ({
              id: item.id,
              title: item.name,
              time: item.time,
              date: item.date,
              tag: item.course?.course_title || 'Live Class',
              image: item.img || item.course?.img || 'assets/images/course/1.jpg',
              status: item.status,
              statusText: item.status_text || 'Upcoming',
              daysLeft: item.days_left || '0',
              maxUser: Number(item.max_user) || 0,
              registeredUsers: Number(item.users_resgistered) || 0,
              conductorName: item.conductor_name || 'Tutor',
              courseTitle: item.course?.course_title || 'Course',
              joinLink: item.link || ''
            }));
          this.blogData.set(data.filter(item => item.status === 1).slice(0, 3));
        }
      }
    });
  }
}
