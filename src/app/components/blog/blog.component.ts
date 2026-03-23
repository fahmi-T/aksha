import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { eventData as eventDataSource } from '../../data/data';
import { EventService } from '../../services/event.service';
import { AuthService } from '../../services/auth.service';

interface EventData {
    id: number;
    image: string;
    tag: string;
    date: string;
    time: string;
    title: string;
    status: any;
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
export class BlogComponent implements OnInit{
  
  protected readonly eventService = inject(EventService);
  protected readonly authService = inject(AuthService);

  page = signal<number>(1);

  // readonly blogData = signal<EventData[]>(eventDataSource.slice(0,3));
  readonly blogData = signal<EventData[]>([]);

  ngOnInit(): void {
    this.authService.isLoggedIn$.subscribe(loggedIn => {
      if(loggedIn) this.getEvents(this.page());
      else setTimeout(() => {this.blogData.set([])},900);
    });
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
            tag: item.course.card_title,
            image: item.img,
            status: item.status
          }))
          this.blogData.set(data.filter(item => item.status === 1).slice(0,3))
        }
      }
    })
  }
}
