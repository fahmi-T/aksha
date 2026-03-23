import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NavbarComponent } from "../../components/navbar/navbar/navbar.component";
import { FaqAboutComponent } from "../../components/faq-about/faq-about.component";
import { FaqComponent } from "../../components/faq/faq.component";
import { GetInTouchComponent } from "../../components/get-in-touch/get-in-touch.component";
import { FooterComponent } from "../../components/footer/footer.component";

type PlanVariant = 'outline' | 'soft' | 'solid';

@Component({
  selector: 'app-pricing',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    NavbarComponent,
    FaqAboutComponent,
    FaqComponent,
    GetInTouchComponent,
    FooterComponent
],
  templateUrl: './pricing.component.html',
  styleUrl: './pricing.component.scss'
})
export class PricingComponent {
  readonly heroTitle = signal('Pricing Plans');
  readonly plans = signal<Array<{
    id: string;
    name: string;
    price: number;
    cadence: string;
    button: string;
    variant: PlanVariant;
  }>>([
    {
      id: 'weekly',
      name: 'Weekly',
      price: 9,
      cadence: '/ Week',
      button: 'Login Now',
      variant: 'outline'
    },
    {
      id: 'monthly',
      name: 'Monthly',
      price: 29,
      cadence: '/ Month',
      button: 'Join Now',
      variant: 'soft'
    },
    {
      id: 'yearly',
      name: 'Yearly',
      price: 299,
      cadence: '/ Year',
      button: 'Subscribe Now',
      variant: 'solid'
    }
  ]);
  readonly features = signal([
    'Full Access',
    'Source Files',
    'Free Appointments',
    'Enhanced Security'
  ]);
  readonly qa = signal({
    title: 'Questions & Answers',
    description: 'Discover a world of knowledge and opportunities with our online education platform pursue a new career.'
  });

  private readonly buttonClassMap: Record<PlanVariant, string> = {
    outline: 'h-8 px-3 tracking-wide inline-flex items-center justify-center font-medium rounded-md border border-violet-600/20 hover:bg-violet-600 text-violet-600 hover:text-white text-sm md:mt-0 mt-4',
    soft: 'h-8 px-3 tracking-wide inline-flex items-center justify-center font-medium rounded-md bg-violet-600/10 hover:bg-violet-600 text-violet-600 hover:text-white text-sm md:mt-0 mt-4',
    solid: 'h-8 px-3 tracking-wide inline-flex items-center justify-center font-medium rounded-md bg-violet-600 text-white text-sm md:mt-0 mt-4'
  };

  classesFor(variant: PlanVariant): string {
    return this.buttonClassMap[variant];
  }
}
