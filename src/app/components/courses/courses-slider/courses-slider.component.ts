import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { coursesData as coursesDataSource } from '../../../data/data';

import {tns} from 'tiny-slider'

interface CoursesData{
    id: number;
    image: string;
    tag1: string;
    tag2: string;
    amount: number;
    lessons: number;
    students: number;
    title: string;
    desc: string;
    user: string;
    name: string;
}

@Component({
  selector: 'app-courses-slider',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
  ],
  templateUrl: './courses-slider.component.html',
  styleUrl: './courses-slider.component.scss'
})
export class CoursesSliderComponent {
  readonly coursesData = signal<CoursesData[]>(coursesDataSource);
  ngAfterViewInit(): void {
    tns({
      container: '.tiny-home-slide-three',
      controls: true,
      mouseDrag: true,
      loop: true,
      rewind: true,
      autoplay: true,
      autoplayButtonOutput: false,
      autoplayTimeout: 3000,
      navPosition: "bottom",
      controlsText: ['<i class="mdi mdi-chevron-left "></i>', '<i class="mdi mdi-chevron-right"></i>'],
      nav: false,
      speed: 400,
      gutter: 0,
      responsive: {
          992: {
              items: 3
          },

          767: {
              items: 2
          },

          320: {
              items: 1
          },
      },
  });
  }
}
