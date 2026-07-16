import { Component, input, computed } from '@angular/core';
import { FormField } from '@angular/forms/signals';
import { PIcon } from '@primeicons/angular/p-icon';
import { AppTooltip } from '../tooltip/tooltip.directive';

@Component({
  selector: 'app-textarea-field',
  imports: [FormField, PIcon, AppTooltip],
  templateUrl: './textarea-field.html',
})
export class TextareaField {
  field           = input.required<any>();
  label           = input<string>();
  placeholder     = input<string>('');
  tooltip         = input<string>();
  tooltipPosition = input<'top' | 'bottom' | 'left' | 'right'>('top');
  disabled        = input<boolean>(false);
  readonly        = input<boolean>(false);
  rows            = input<number>(3);

  readonly fieldErrors = computed(() => {
    const field = this.field()?.();
    if (!field?.touched?.()) return null;
    const errors = field?.errors() ?? null;
    console.log('errors', errors);
    return errors.length > 0 ? errors : null;
  });
}
