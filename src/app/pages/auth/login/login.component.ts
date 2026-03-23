import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BackToHomeComponent } from "../../../components/back-to-home/back-to-home.component";

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    RouterLink,
    BackToHomeComponent
],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  readonly heading = signal('Login');
  readonly actionLabel = signal('Login / Sign in');
  readonly rememberMe = signal(false);

  toggleRemember() {
    this.rememberMe.update((value) => !value);
  }
}
