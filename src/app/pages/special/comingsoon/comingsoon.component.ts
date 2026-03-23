import { CommonModule } from '@angular/common';
import { Component, OnDestroy, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BackToHomeComponent } from "../../../components/back-to-home/back-to-home.component";

@Component({
  selector: 'app-comingsoon',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    BackToHomeComponent
],
  templateUrl: './comingsoon.component.html',
  styleUrl: './comingsoon.component.scss'
})
export class ComingsoonComponent implements OnDestroy {
  readonly currentYear = signal(new Date().getFullYear());
  readonly timeLeft = signal({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  private countdownDate: Date = new Date('September 13, 2025 6:0:0');
  private intervalId: ReturnType<typeof setInterval> | undefined;

  constructor() {
    this.tick();
    this.intervalId = setInterval(() => this.tick(), 1000);
  }

  ngOnDestroy(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  private tick() {
    const now = Date.now();
    const difference = this.countdownDate.getTime() - now;
    const days = Math.max(0, Math.floor(difference / (1000 * 60 * 60 * 24)));
    const hours = Math.max(0, Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)));
    const minutes = Math.max(0, Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)));
    const seconds = Math.max(0, Math.floor((difference % (1000 * 60)) / 1000));
    this.timeLeft.set({ days, hours, minutes, seconds });
  }
}
