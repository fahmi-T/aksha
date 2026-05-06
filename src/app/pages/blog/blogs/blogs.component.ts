import { Component, inject, OnInit, signal } from '@angular/core';
import { NavbarComponent } from "../../../components/navbar/navbar/navbar.component";
import { NewsletterComponent } from "../../../components/newsletter/newsletter.component";
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FooterComponent } from "../../../components/footer/footer.component";
import { EventService } from '../../../services/event.service';

interface BlogData{
    id: number;
    image: string;
    tag: string;
    date: string;
    title: string;
}

@Component({
  selector: 'app-blogs',
  standalone: true,
  imports: [
    CommonModule,
    NavbarComponent,
    NewsletterComponent,
    RouterLink,
    FooterComponent
],
  templateUrl: './blogs.component.html',
  styleUrl: './blogs.component.scss'
})
export class BlogsComponent implements OnInit {
  private eventService = inject(EventService);
  readonly blogData = signal<BlogData[]>([]);

  ngOnInit(): void {
    this.eventService.getEvents(1).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.blogData.set((res.data?.event_list || []).map((item: any) => ({
            id: item.id,
            image: item.img || item.course?.img || 'assets/images/course/1.jpg',
            tag: item.course?.card_title || item.course?.course_title || 'Event',
            date: item.date,
            title: item.name,
          })));
        }
      },
      error: (err) => console.error('Failed to load events', err),
    });
  }
}
