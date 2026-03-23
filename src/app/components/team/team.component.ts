import { Component, signal } from '@angular/core';

import { teamData as teamDataSource } from '../../data/data';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

interface TeamData{
    image: string;
    name: string;
    position: string;
    social: string[];
}

@Component({
  selector: 'app-team',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink
  ],
  templateUrl: './team.component.html',
  styleUrl: './team.component.scss'
})
export class TeamComponent {
  readonly teamData = signal<TeamData[]>(teamDataSource.slice(0,4));
}
