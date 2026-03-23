import { Component, signal } from '@angular/core';

import { counterData as counterDataSource } from '../../data/data';
import { CommonModule } from '@angular/common';
import { CountUpModule } from 'ngx-countup';

interface CounterData{
  value: number;
  symbol: string;
  title: string;
}

@Component({
  selector: 'app-cta',
  standalone: true,
  imports: [
    CommonModule,
    CountUpModule
  ],
  templateUrl: './cta.component.html',
  styleUrl: './cta.component.scss'
})
export class CtaComponent {
  readonly counterData = signal<CounterData[]>(counterDataSource);
}
