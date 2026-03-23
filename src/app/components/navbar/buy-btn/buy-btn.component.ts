import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, Input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {NgClickOutsideDirective} from 'ng-click-outside2';
import { AuthDrawerComponent } from '../../auth-drawer/auth-drawer.component';
import { AuthService } from '../../../services/auth.service';
import { PopupButton, PopupService } from '../../popup/popup.service';

@Component({
  selector: 'app-buy-btn',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    NgClickOutsideDirective,
    AuthDrawerComponent
  ],
  templateUrl: './buy-btn.component.html',
  styleUrl: './buy-btn.component.scss'
})
export class BuyBtnComponent {

  private authService = inject(AuthService);
  private popup = inject(PopupService);

  @Input() navlight:any

  readonly showCart = signal(false);

  // isLoggedIn = computed(() => this.authService.isLoggedIn())
  isLoggedIn = signal<boolean>(false);

  constructor() {
    this.authService.isLoggedIn$.subscribe(isLoggedIn => this.isLoggedIn.set(isLoggedIn))
    effect(() => {
      console.log(this.isLoggedIn())
    });
    this.getPropfile();
  }

  onClickedOutside(e: Event) {
    this.showCart.set(false)
  }

  toggleCart() {
    this.showCart.update((value) => !value)
  }

  readonly showUser = signal(false);

  onClickedOutside2(e: Event) {
    this.showUser.set(false)
  }

  toggleUser() {
    this.showUser.update((value) => !value)
  }

  readonly search = signal(false);

  onClickedOutside3(e: Event) {
    this.search.set(false)
  }

  toggleSearch() {
    this.search.update((value) => !value)
  }

  getPropfile(){
    this.authService.getProfile().subscribe({
      next: (res: any) => {
        if (res.success) {

        }
      }
    })
  }

  logOut() {
    const buttons: PopupButton[] = [
      {
        text: 'Confirm',
        handler: () => {
          this.popup.close(); 
          this.authService.logout();
        },
        class: 'inline-flex w-full justify-center rounded-md bg-green-600 px-3 py-2 text-sm font-semibold text-white hover:bg-green-500 sm:ml-3 sm:w-auto'
      },
      {
        text: 'Cancel',
        handler: () => this.popup.close(),
        class: 'mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 sm:mt-0 sm:w-auto'
      }
    ];
    this.popup.warn('Are you sure you want to log out of your account', 'Log Out!', buttons);
  }
}
