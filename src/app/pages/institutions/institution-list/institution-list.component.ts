import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { NavbarComponent } from '../../../components/navbar/navbar/navbar.component';
import { FooterComponent } from '../../../components/footer/footer.component';
import { InstitutionApiItem, InstitutionService } from '../../../services/institution.service';
import { Institution } from '../../../data/institution-data';
import { environment } from '../../../../environments/environments';

@Component({
    selector: 'app-institution-list',
    standalone: true,
    imports: [CommonModule, RouterLink, NavbarComponent, FooterComponent],
    templateUrl: './institution-list.component.html',
    styleUrl: './institution-list.component.scss',
})
export class InstitutionListComponent implements OnInit {
    private institutionService = inject(InstitutionService);
    private router = inject(Router);
    readonly defaultInstitutionBanner = 'assets/images/course/1.jpg';
    readonly defaultInstitutionLogo = 'assets/images/team/1.jpg';

    institutions = signal<InstitutionCard[]>([]);
    searchTerm = signal<string>('');

    filteredInstitutions = () => {
        return this.institutions();
    };

    ngOnInit(): void {
        this.loadInstitutions();
    }

    onSearch(event: Event): void {
        const input = event.target as HTMLInputElement;
        this.searchTerm.set(input.value);
        this.loadInstitutions(input.value);
    }

    goToInstitution(id: string | number): void {
        this.router.navigate(['/institutions', id]);
    }

    useDefaultImage(event: Event, fallback = this.defaultInstitutionBanner): void {
        const image = event.target as HTMLImageElement;
        image.src = fallback;
    }

    private loadInstitutions(search = ''): void {
        this.institutionService.getInstitutionList(1, search).subscribe({
            next: (res) => {
                if (res.success) {
                    this.institutions.set((res.data.institutions || []).map(item => this.mapInstitution(item)));
                }
            },
            error: () => {
                const term = search.toLowerCase().trim();
                const institutions = this.institutionService.getInstitutions();
                const filtered = term
                    ? institutions.filter(
                        i =>
                            i.name.toLowerCase().includes(term) ||
                            i.location.toLowerCase().includes(term) ||
                            i.description.toLowerCase().includes(term)
                    )
                    : institutions;

                this.institutions.set(filtered);
            },
        });
    }

    private mapInstitution(item: InstitutionApiItem): InstitutionCard {
        const institutionImage = this.getInstitutionImageUrl(item.institution_img);

        return {
            id: item.id,
            name: item.name,
            logo: institutionImage || this.defaultInstitutionLogo,
            banner: institutionImage || this.defaultInstitutionBanner,
            description: item.code,
            location: item.address || 'Location not available',
            studentCount: Number(item.enrolled_student_count) || 0,
            courseCount: Number(item.course_count) || 0,
            categoryIds: [],
        };
    }

    private getInstitutionImageUrl(imagePath?: string | null): string {
        if (!imagePath) {
            return '';
        }

        const trimmedPath = imagePath.trim();

        if (!trimmedPath) {
            return '';
        }

        if (/^(https?:)?\/\//i.test(trimmedPath) || trimmedPath.startsWith('assets/')) {
            return trimmedPath;
        }

        const apiOrigin = new URL(environment.apiUrl).origin;
        return `${apiOrigin}${trimmedPath.startsWith('/') ? '' : '/'}${trimmedPath}`;
    }
}

type InstitutionCard = Omit<Institution, 'id'> & {
    id: string | number;
};
