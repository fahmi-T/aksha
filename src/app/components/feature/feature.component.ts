import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

interface FeatureData {
  icon: string;
  title: string;
  desc: string;
}

@Component({
  selector: 'app-feature',
  standalone: true,
  imports: [
    RouterLink,
    CommonModule
  ],
  templateUrl: './feature.component.html',
  styleUrl: './feature.component.scss'
})
export class FeatureComponent {
  readonly featureData = signal<FeatureData[]>([
    {
      icon: 'iconoir-learning',
      title: 'Relaxing & Focused Learning',
      desc: 'A clean, distraction-free learning experience with structured modules, simple navigation, and progress tracking that keeps you consistent.'
    },
    {
      icon: 'iconoir-medal-1st',
      title: 'Certificate Pathways',
      desc: 'Earn certificates through skill-based assessments and practical tasks—aligned to real roles, projects, and research outcomes.'
    },
    {
      icon: 'iconoir-user-badge-check',
      title: 'Private Mentoring',
      desc: 'Get guidance from mentors on learning plans, project execution, research writing, and next-step career decisions.'
    },
    {
      icon: 'iconoir-brain',
      title: 'Creative & Critical Thinking',
      desc: 'Train your mind to ask better questions, validate ideas, solve problems scientifically, and build research-ready thinking habits.'
    },
  ])
}