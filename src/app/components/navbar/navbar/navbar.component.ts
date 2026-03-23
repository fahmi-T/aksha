import { CommonModule } from '@angular/common';
import { Component, HostListener, inject, Input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import * as feather from 'feather-icons'
import { BuyBtnComponent } from "../buy-btn/buy-btn.component";
import { AuthDrawerComponent } from '../../auth-drawer/auth-drawer.component';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    BuyBtnComponent,
    // AuthDrawerComponent
],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss'
})

export class NavbarComponent {

  protected readonly authService = inject(AuthService);

  @Input() navlight:any
  @Input() tagline:any

  readonly manu = signal('');
  readonly subManu = signal('');
  readonly toggleManu = signal(false);

  isLoggedIn = signal<boolean> (false);

    ngAfterViewInit(): void {
      feather.replace()
    }
    constructor(private router: Router) {}

    ngOnInit() {
      const current = this.router.url;
      this.manu.set(current)
      this.subManu.set(current)
      window.scrollTo(0, 0);
      this.authService.isLoggedIn$.subscribe(isLoggedIn => this.isLoggedIn.set(isLoggedIn))
    }
    
    openManu(item:string){
      this.subManu.set(item)
    }

    toggleMenu(){
      this.toggleManu.update((value) => !value)
    }

    readonly scroll = signal(false);

    @HostListener("window:scroll")
    onhandlerScroll(){
      if (window.scrollY > 0) {
        this.scroll.set(true)
      }else{
        this.scroll.set(false)
      }
    }
} 
