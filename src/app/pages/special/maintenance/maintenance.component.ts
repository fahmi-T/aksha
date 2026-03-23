import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, OnDestroy, signal } from '@angular/core';
import { BackToHomeComponent } from "../../../components/back-to-home/back-to-home.component";

@Component({
  selector: 'app-maintenance',
  standalone: true,
  imports: [
    CommonModule,
    BackToHomeComponent
],
  templateUrl: './maintenance.component.html',
  styleUrl: './maintenance.component.scss'
})
export class MaintenanceComponent implements AfterViewInit, OnDestroy {
  readonly countdown = signal({ minutes: 0, remainingSeconds: 0 });

  private seconds = 3599;
  private intervalId: ReturnType<typeof setInterval> | undefined;

  ngAfterViewInit() {
    this.calculateTimeRemaining();
    this.intervalId = setInterval(() => {
      this.calculateTimeRemaining();
    }, 1000);
  }

  ngOnDestroy(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  private calculateTimeRemaining() {
    const minutes = Math.round((this.seconds - 30) / 60);
    const remainingSeconds = this.seconds % 60;
    this.countdown.set({ minutes, remainingSeconds });

    if (this.seconds === 0) {
      if (this.intervalId) {
        clearInterval(this.intervalId);
      }
      return;
    }

    this.seconds -= 1;
  }
}
