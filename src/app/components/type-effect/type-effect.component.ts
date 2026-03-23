import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-type-effect',
  standalone: true,
  imports: [],
  templateUrl: './type-effect.component.html',
  styleUrl: './type-effect.component.scss'
})
export class TypeEffectComponent {
  readonly message = signal('type-effect works!');
}
