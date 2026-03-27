import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NavbarComponent } from '../../../components/navbar/navbar/navbar.component';
import { FooterComponent } from '../../../components/footer/footer.component';
import { EventService } from '../../../services/event.service';
import { AuthService } from '../../../services/auth.service';

@Component({
    selector: 'app-events',
    standalone: true,
    imports: [CommonModule, RouterLink, NavbarComponent, FooterComponent],
    templateUrl: './events.component.html',
    styleUrl: './events.component.scss',
})
export class EventsComponent implements OnInit {
    private eventService = inject(EventService);
    private authService = inject(AuthService);

    isLoggedIn = computed(() => this.authService.isLoggedIn());
    events = signal<any[]>([]);
    isLoading = signal(true);
    // Track if user has any enrolled courses with events
    hasEnrolledEvents = signal(false);

    ngOnInit(): void {
        if (this.isLoggedIn()) {
            this.loadEnrolledEvents();
        } else {
            // Not logged in — stop loading, show login prompt
            this.isLoading.set(false);
        }
    }

    private loadEnrolledEvents(): void {
        this.isLoading.set(true);
        this.eventService.getEnrolledEvents(1).subscribe({
            next: (res: any) => {
                if (res.success) {
                    const data = res.data?.events || [];
                    this.events.set(data);
                    this.hasEnrolledEvents.set(data.length > 0);
                }
                this.isLoading.set(false);
            },
            error: () => this.isLoading.set(false),
        });
    }

    formatDate(dateStr: string): string {
        if (!dateStr) return 'TBA';
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    }
}