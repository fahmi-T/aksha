import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import * as feather from 'feather-icons'

@Component({
  selector: 'app-back-to-home',
  standalone: true,
  imports: [
    RouterLink
  ],
  templateUrl: './back-to-home.component.html',
  styleUrl: './back-to-home.component.scss'
})
export class BackToHomeComponent {
  readonly homeLink = signal('/');

  ngAfterViewInit(): void {
    feather.replace()
  }
}
