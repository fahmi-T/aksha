import { Component, signal } from '@angular/core';
import { NavbarComponent } from "../../../components/navbar/navbar/navbar.component";
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { youtubeList as youtubeItems } from '../../../data/data';
import { CoursesSidebarComponent } from "../../../components/courses/courses-sidebar/courses-sidebar.component";
import { NewsletterComponent } from "../../../components/newsletter/newsletter.component";
import { FooterComponent } from "../../../components/footer/footer.component";
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

interface YoutubeItem{
  id: number;
  video: string;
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
  selector: 'app-youtube-listing',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    NavbarComponent,
    CoursesSidebarComponent,
    NewsletterComponent,
    FooterComponent
],
  templateUrl: './youtube-listing.component.html',
  styleUrl: './youtube-listing.component.scss'
})
export class YoutubeListingComponent {
  readonly videos = signal<YoutubeItem[]>(youtubeItems);

  constructor(private sanitizer: DomSanitizer) {}

  sanitizeUrl(url: string): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }
  
}
