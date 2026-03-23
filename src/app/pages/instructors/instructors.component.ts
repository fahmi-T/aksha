import { Component, signal } from '@angular/core';
import { NavbarComponent } from "../../components/navbar/navbar/navbar.component";
import { CommonModule } from '@angular/common';

import { teamData as teamDataSource } from '../../data/data';
import { RouterLink } from '@angular/router';
import { FaqAboutComponent } from "../../components/faq-about/faq-about.component";
import { FaqComponent } from "../../components/faq/faq.component";
import { GetInTouchComponent } from "../../components/get-in-touch/get-in-touch.component";
import { FooterComponent } from "../../components/footer/footer.component";

interface TeamData{
  image: string;
  name: string;
  position: string;
  social: string[];
}

@Component({
  selector: 'app-instructors',
  standalone: true,
  imports: [
    CommonModule,
    NavbarComponent,
    RouterLink,
    FaqAboutComponent,
    FaqComponent,
    GetInTouchComponent,
    FooterComponent
],
  templateUrl: './instructors.component.html',
  styleUrl: './instructors.component.scss'
})
export class InstructorsComponent {
  readonly teamData = signal<TeamData[]>(teamDataSource);
}
