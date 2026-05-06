import { CommonModule } from '@angular/common';
import { Component, DestroyRef, effect, inject, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EventService } from '../../services/event.service';

interface EventData{
    id: number;
    image: string;
    tag: string;
    date: string;
    time: string;
    title: string;
    status: any;
}
@Component({
  selector: 'app-blog-sidebars',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink
  ],
  templateUrl: './blog-sidebars.component.html',
  styleUrl: './blog-sidebars.component.scss'
})
export class BlogSidebarsComponent {

  protected readonly eventService = inject(EventService);
  
  page = signal<number>(1);
  
  readonly allEvents = signal<EventData[]>([])
  readonly recentPost = signal<EventData[]>([
    // {
    //   id: 1,
    //   image:'assets/images/course/6.jpg',
    //   title:'10 Things You About Real Estate',
    //   date:'13th March 2025'
    // },
    // {
    //   id: 2,
    //   image:'assets/images/course/7.jpg',
    //   title:'Why We Love Real Estate',
    //   date:'5th May 2025'
    // },
    // {
    //   id: 3,
    //   image:'assets/images/course/8.jpg',
    //   title:'110 Quick Tips About Real Estate',
    //   date:'19th June 2025'
    // },
  ]);

  readonly social = signal([
    'facebook','instagram','twitter','linkedin','github','youtube','gitlab'
  ]);

  searchText = signal('');

  constructor() {
    this.getEvents(this.page());
     let timer: any;
    const destroy = inject(DestroyRef);
     effect((onCleanup) => {
      const term = this.searchText().trim();
      const recentEvents = this.allEvents().filter(item =>item.title.toLowerCase().includes(term.toLowerCase())).splice(0,3)
      clearTimeout(timer);
        timer = setTimeout(() => this.recentPost.set(recentEvents),400);
        onCleanup(() => clearTimeout(timer));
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
            tag: item.course?.card_title || item.course?.course_title || 'Event',
            image: item.img || item.course?.img || 'assets/images/course/1.jpg',
            status: item.status
          }))
          this.allEvents.set(data.filter(item => item.status === 1).slice(0,3))
        }
      }
    })
  }
}
