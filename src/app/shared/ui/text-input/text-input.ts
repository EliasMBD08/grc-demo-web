import { Component, input, computed } from '@angular/core';
import { FormField } from '@angular/forms/signals';
import { PIcon } from '@primeicons/angular/p-icon';
import { AppTooltip } from '../tooltip/tooltip.directive';

@Component({
  selector: 'app-text-input',
  imports: [FormField, PIcon, AppTooltip],
  templateUrl: './text-input.html',
})
export class TextInput {
  field           = input.required<any>();
  label           = input<string>();
  placeholder     = input<string>('');
  tooltip         = input<string>();
  tooltipPosition = input<'top' | 'bottom' | 'left' | 'right'>('top');
  disabled        = input<boolean>(false);
  readonly        = input<boolean>(false);
  type            = input<'text' | 'email' | 'password' | 'number' | 'tel' | 'url'>('text');

  readonly fieldErrors = computed(() => {
    const fieldState = this.field()?.();
    if (!fieldState?.touched()) return null;
    const errors = fieldState.errors();
    return errors.length > 0 ? errors : null;
  });
}
