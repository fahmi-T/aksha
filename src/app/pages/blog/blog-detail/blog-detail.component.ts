import { CommonModule } from '@angular/common';
import { Component, effect, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { NavbarComponent } from "../../../components/navbar/navbar/navbar.component";
import { NewsletterComponent } from "../../../components/newsletter/newsletter.component";
import { BlogComponent } from "../../../components/blog/blog.component";
import { BlogSidebarsComponent } from "../../../components/blog-sidebars/blog-sidebars.component";
import { FooterComponent } from "../../../components/footer/footer.component";
import { ActivatedRoute } from '@angular/router';

import { eventData as eventDataSource } from '../../../data/data';
import { Subscription } from 'rxjs';
import { EventService } from '../../../services/event.service';

type BlogData = (typeof eventDataSource)[number];

@Component({
  selector: 'app-blog-detail',
  standalone: true,
  imports: [
    CommonModule,
    NavbarComponent,
    NewsletterComponent,
    BlogComponent,
    BlogSidebarsComponent,
    FooterComponent
],
  templateUrl: './blog-detail.component.html',
  styleUrl: './blog-detail.component.scss'
})
export class BlogDetailComponent implements OnInit, OnDestroy {
 
 protected readonly eventService = inject(EventService);

  blog = signal<any | undefined>(undefined);

  showPopup = signal(false);
  isStartingSoon = signal(false);

  countdown = signal({
    months: 0,
    days: 0,
    hours: 0,
    minutes: 0
  });

  private paramSub?: Subscription;
  private timer: any;

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.paramSub = this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) this.getEventByID(id);
    });
  }

  ngOnDestroy(): void {
    this.paramSub?.unsubscribe();
    clearInterval(this.timer);
  }

  getEventByID(id: number | string) {
    this.eventService.getEventByID(id).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.blog.set(res.data);
        }
      }
    });
  }

  // 🔹 GET STARTED CLICK (24-hour safe)
  onGetStartedClick(event: Event) {
    event.preventDefault();

    const blog = this.blog();
    if (!blog) return;

    let eventDateTime: Date;

    // ISO datetime → already 24-hour
    if (typeof blog.date === 'string' && blog.date.includes('T')) {
      eventDateTime = new Date(blog.date);
    }
    // Date + 24-hour time (HH:mm)
    else {
      eventDateTime = new Date(`${blog.date} ${blog.time}`);
    }

    if (isNaN(eventDateTime.getTime())) {
      console.error('Invalid event date/time', blog.date, blog.time);
      return;
    }

    const diffMs = eventDateTime.getTime() - Date.now();

    // Event started → open link
    if (diffMs <= 0) {
      window.open(blog.link, '_blank');
      return;
    }

    // Less than 1 hour → Starting shortly
    this.isStartingSoon.set(diffMs <= 60 * 60 * 1000);

    this.showPopup.set(true);
    this.startCountdown(eventDateTime);
  }

  // 🔹 Countdown (months, days, hours, minutes)
  startCountdown(eventDate: Date) {
    clearInterval(this.timer);

    this.timer = setInterval(() => {
      const diff = eventDate.getTime() - Date.now();

      if (diff <= 0) {
        clearInterval(this.timer);
        this.showPopup.set(false);
        return;
      }

      const minutes = Math.floor(diff / 60000);
      const hours = Math.floor(minutes / 60);
      const days = Math.floor(hours / 24);
      const months = Math.floor(days / 30);

      this.countdown.set({
        months,
        days: days % 30,
        hours: hours % 24,
        minutes: minutes % 60
      });
    }, 1000);
  }

  closePopup() {
    this.showPopup.set(false);
    clearInterval(this.timer);
  }
}
