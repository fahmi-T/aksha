import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { NavbarComponent } from "../../components/navbar/navbar/navbar.component";
import { FooterComponent } from "../../components/footer/footer.component";
import { contactInfo } from '../../data/data';
import { SafeUrlPipe } from '../../pipes/safe-url.pipe';

@Component({
  selector: 'app-contactus',
  standalone: true,
  imports: [
    CommonModule,
    NavbarComponent,
    FooterComponent,
    // RouterLink removed - it wasn't being used
    SafeUrlPipe
  ],
  templateUrl: './contactus.component.html',
  styleUrl: './contactus.component.scss'
})
export class ContactusComponent {
  readonly open = signal(false);
  readonly contactInfo = signal(contactInfo);

  // Add this method to handle phone link formatting
  getPhoneLink(): string {
    return 'tel:' + this.contactInfo().phone.replace(/[\s-]/g, '');
  }

  toggle(e: any) {
    e.preventDefault();
    this.open.update((value) => !value);
  }
}