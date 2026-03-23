import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { NavbarComponent } from "../../components/navbar/navbar/navbar.component";
import { FeatureComponent } from "../../components/feature/feature.component";
import { ClientComponent } from "../../components/client/client.component";
import { FaqAboutComponent } from "../../components/faq-about/faq-about.component";
import { FaqComponent } from "../../components/faq/faq.component";
import { GetInTouchComponent } from "../../components/get-in-touch/get-in-touch.component";
import { FooterComponent } from "../../components/footer/footer.component";

@Component({
  selector: 'app-features',
  standalone: true,
  imports: [
    CommonModule,
    NavbarComponent,
    FeatureComponent,
    ClientComponent,
    FaqAboutComponent,
    FaqComponent,
    GetInTouchComponent,
    FooterComponent
],
  templateUrl: './features.component.html',
  styleUrl: './features.component.scss'
})
export class FeaturesComponent {
  readonly heroTitle = signal('Services / Features');
  readonly reviews = signal({
    title: 'What Our Students Say ?',
    description: 'Discover a world of knowledge and opportunities with our online education platform pursue a new career.'
  });
  readonly qa = signal({
    title: 'Questions & Answers',
    description: 'Discover a world of knowledge and opportunities with our online education platform pursue a new career.'
  });
}
