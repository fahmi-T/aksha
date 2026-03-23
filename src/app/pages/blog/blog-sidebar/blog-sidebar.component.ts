import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { NavbarComponent } from "../../../components/navbar/navbar/navbar.component";
import { eventData as eventDataSource } from '../../../data/data';
import { RouterLink } from '@angular/router';
import { BlogSidebarsComponent } from "../../../components/blog-sidebars/blog-sidebars.component";
import { NewsletterComponent } from "../../../components/newsletter/newsletter.component";
import { FooterComponent } from "../../../components/footer/footer.component";
import { EventService } from '../../../services/event.service';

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
  selector: 'app-blog-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    NavbarComponent,
    BlogSidebarsComponent,
    NewsletterComponent,
    FooterComponent
],
  templateUrl: './blog-sidebar.component.html',
  styleUrl: './blog-sidebar.component.scss'
})
export class BlogSidebarComponent {
 protected readonly eventService = inject(EventService);

  page = signal<number>(1);

  // readonly blogData = signal<EventData[]>(eventDataSource.slice(0,3));
  readonly blogData = signal<EventData[]>([]);

  ngOnInit(): void {
    this.getEvents(this.page())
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
