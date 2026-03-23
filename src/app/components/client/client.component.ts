import { Component, signal } from '@angular/core';
import { clientData as clientDataSource } from '../../data/data';
import { CommonModule } from '@angular/common';
import { tns } from 'tiny-slider';

interface ClientData{
  image: string;
  name: string;
  position: string;
  desc: string;
  rate: string[];
}

@Component({
  selector: 'app-client',
  standalone: true,
  imports: [
    CommonModule
  ],
  templateUrl: './client.component.html',
  styleUrl: './client.component.scss'
})
export class ClientComponent {
  readonly clientData = signal<ClientData[]>(clientDataSource);

  ngAfterViewInit(): void {
    //Called after ngAfterContentInit when the component's view has been initialized. Applies to components only.
    //Add 'implements AfterViewInit' to the class.
    tns({
      container: '.tiny-three-item',
      controls: false,
      mouseDrag: true,
      loop: true,
      rewind: true,
      autoplay: true,
      autoplayButtonOutput: false,
      autoplayTimeout: 3000,
      navPosition: "bottom",
      speed: 400,
      gutter: 12,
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
