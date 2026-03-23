import { Component, signal } from '@angular/core';
import { NavbarComponent } from "../../../components/navbar/navbar/navbar.component";
import { NewsletterComponent } from "../../../components/newsletter/newsletter.component";
import { eventData as eventDataSource } from '../../../data/data';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FooterComponent } from "../../../components/footer/footer.component";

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
export class BlogsComponent {
  readonly blogData = signal<BlogData[]>(eventDataSource);
}
