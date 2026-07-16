import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { PIcon } from '@primeicons/angular/p-icon';

@Component({
  selector: 'app-nav-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (icon().startsWith('/')) {
      <img class="w-4 h-4" [src]="icon()" [alt]="label()" />
    } @else {
      <svg [pIcon]="icon()"></svg>
    }
  `,
  imports: [PIcon]
})
export class NavIcon {
  icon = input.required<string>();
  label = input<string>('');
}
