import {
  ChangeDetectionStrategy,
  Component,
  contentChild,
  input,
  TemplateRef,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

@Component({
  selector: 'app-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet],
  templateUrl: './app-card.html',
  host: {
    class: 'flex flex-col min-h-0',
  },
})
export class AppCard {
  title = input<string>();
  subtitle = input<string>();
  hoverable = input<boolean>(false);
  scrollable = input<boolean>(false);
  stickyHeader = input<boolean>(false);
  bodyClass = input<string>('');
  headerClass = input<string>('');
  footerClass = input<string>('');

  headerTpl = contentChild<TemplateRef<unknown>>('header');
  footerTpl = contentChild<TemplateRef<unknown>>('footer');
}