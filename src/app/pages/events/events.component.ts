import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FooterComponent } from '../../components/footer/footer.component';
import { NavbarComponent } from '../../components/navbar/navbar/navbar.component';
import { EventService } from '../../services/event.service';

interface LiveClass {
    id: string | number;
    name: string;
    link: string;
    img: string;
    time: string;
    date: string;
    status: number;
    daysLeft: string;
    statusText: string;
    maxUser: number;
    registeredUsers: number;
    conductorName: string;
    conductorPhone: string;
    courseTitle: string;
    courseLevel: string;
    courseDuration: string;
    courseDescription: string;
}

@Component({
    selector: 'app-events',
    standalone: true,
    imports: [CommonModule, RouterLink, NavbarComponent, FooterComponent],
    templateUrl: './events.component.html',
    styleUrl: './events.component.scss',
})
export class EventsComponent implements OnInit {
    private eventService = inject(EventService);

    events = signal<LiveClass[]>([]);
    isLoading = signal(true);

    ngOnInit(): void {
        this.loadLiveClasses();
    }

    private loadLiveClasses(): void {
        this.isLoading.set(true);
        this.eventService.getEvents(1).subscribe({
            next: (res: any) => {
                if (res.success) {
                    const data = (res.data?.event_list || []).map((item: any) => this.mapLiveClass(item));
                    this.events.set(data);
                }
                this.isLoading.set(false);
            },
            error: () => this.isLoading.set(false),
        });
    }

    private mapLiveClass(item: any): LiveClass {
        return {
            id: item.id,
            name: item.name,
            link: item.link || '',
            img: item.img || item.course?.img || 'assets/images/course/1.jpg',
            time: item.time,
            date: item.date,
            status: Number(item.status) || 0,
            daysLeft: item.days_left || '0',
            statusText: item.status_text || 'Upcoming',
            maxUser: Number(item.max_user) || 0,
            registeredUsers: Number(item.users_resgistered) || 0,
            conductorName: item.conductor_name || 'Tutor',
            conductorPhone: item.conductor_phone || '',
            courseTitle: item.course?.course_title || 'Course',
            courseLevel: item.course?.level || '',
            courseDuration: item.course?.duration || '',
            courseDescription: item.course?.description || item.course?.overview || 'No description available.',
        };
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
