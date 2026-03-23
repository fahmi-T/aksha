import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { NavbarComponent } from "../../components/navbar/navbar/navbar.component";
import { AboutOneComponent } from "../../components/about-one/about-one.component";
import { FeatureComponent } from "../../components/feature/feature.component";
import { CtaComponent } from "../../components/cta/cta.component";
import { TeamComponent } from "../../components/team/team.component";
import { ClientComponent } from "../../components/client/client.component";
import { GetInTouchComponent } from "../../components/get-in-touch/get-in-touch.component";
import { FooterComponent } from "../../components/footer/footer.component";

@Component({
  selector: 'app-aboutus',
  standalone: true,
  imports: [
    CommonModule,
    NavbarComponent,
    AboutOneComponent,
    FeatureComponent,
    CtaComponent,
    TeamComponent,
    ClientComponent,
    GetInTouchComponent,
    FooterComponent
  ],
  templateUrl: './aboutus.component.html',
  styleUrl: './aboutus.component.scss'
})
export class AboutusComponent {
  readonly heroTitle = signal('About Us');

  readonly featureSection = signal({
    title: 'Discover Powerful Features',
    description: 'Discover a world of knowledge, skills, and guided research—built to help you learn faster, apply better, and grow professionally.'
  });

  readonly teamSection = signal({
    title: 'Mentors & Research Guides',
    description: 'Meet our experienced mentors who guide learners through research-focused learning paths and real-world applications.'
  });

  readonly reviewSection = signal({
    title: 'What Our Students Say ?',
    description: 'Hear from learners who transformed their skills and careers through The Researcher\'s research-focused learning ecosystem.'
  });
}