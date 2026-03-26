import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { NavbarComponent } from '../../../components/navbar/navbar/navbar.component';
import { FooterComponent } from '../../../components/footer/footer.component';
import { InstitutionService } from '../../../services/institution.service';
import { Institution } from '../../../data/institution-data';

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

    institutions = signal<Institution[]>([]);
    searchTerm = signal<string>('');

    filteredInstitutions = () => {
        const term = this.searchTerm().toLowerCase().trim();
        if (!term) return this.institutions();
        return this.institutions().filter(
            i =>
                i.name.toLowerCase().includes(term) ||
                i.location.toLowerCase().includes(term) ||
                i.description.toLowerCase().includes(term)
        );
    };

    ngOnInit(): void {
        this.institutions.set(this.institutionService.getInstitutions());
    }

    onSearch(event: Event): void {
        const input = event.target as HTMLInputElement;
        this.searchTerm.set(input.value);
    }

    goToInstitution(id: number): void {
        this.router.navigate(['/institutions', id]);
    }
}