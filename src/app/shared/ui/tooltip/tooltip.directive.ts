import { Directive, ElementRef, HostListener, input, OnDestroy, Renderer2 } from '@angular/core';

@Directive({
  selector: '[appTooltip]',
  standalone: true,
})
export class AppTooltip implements OnDestroy {
  appTooltip = input<string>('');
  tooltipPosition = input<'top' | 'bottom' | 'left' | 'right'>('top');

  private tooltipEl: HTMLElement | null = null;

  constructor(private el: ElementRef, private renderer: Renderer2) {}

  @HostListener('mouseenter')
  show() {
    if (!this.appTooltip()) return;
    this.tooltipEl = this.renderer.createElement('div');
    this.renderer.setProperty(this.tooltipEl, 'textContent', this.appTooltip());
    this.renderer.addClass(this.tooltipEl, 'tooltip-bubble');
    this.renderer.setStyle(this.tooltipEl, 'position', 'fixed');
    this.renderer.setStyle(this.tooltipEl, 'zIndex', '9999');
    this.renderer.setStyle(this.tooltipEl, 'background', '#1f2937');
    this.renderer.setStyle(this.tooltipEl, 'color', '#fff');
    this.renderer.setStyle(this.tooltipEl, 'padding', '4px 8px');
    this.renderer.setStyle(this.tooltipEl, 'borderRadius', '4px');
    this.renderer.setStyle(this.tooltipEl, 'fontSize', '12px');
    this.renderer.setStyle(this.tooltipEl, 'maxWidth', '200px');
    this.renderer.setStyle(this.tooltipEl, 'whiteSpace', 'pre-wrap');
    this.renderer.setStyle(this.tooltipEl, 'pointerEvents', 'none');
    this.renderer.appendChild(document.body, this.tooltipEl);
    this.positionTooltip();
  }

  @HostListener('mouseleave')
  hide() {
    if (this.tooltipEl) {
      this.renderer.removeChild(document.body, this.tooltipEl);
      this.tooltipEl = null;
    }
  }

  private positionTooltip() {
    if (!this.tooltipEl) return;
    const rect = this.el.nativeElement.getBoundingClientRect();
    const tip = this.tooltipEl;
    const offset = 6;
    let top = 0, left = 0;

    tip.style.visibility = 'hidden';
    const tipRect = tip.getBoundingClientRect();
    tip.style.visibility = 'visible';

    switch (this.tooltipPosition()) {
      case 'bottom':
        top = rect.bottom + offset;
        left = rect.left + rect.width / 2 - tipRect.width / 2;
        break;
      case 'left':
        top = rect.top + rect.height / 2 - tipRect.height / 2;
        left = rect.left - tipRect.width - offset;
        break;
      case 'right':
        top = rect.top + rect.height / 2 - tipRect.height / 2;
        left = rect.right + offset;
        break;
      default:
        top = rect.top - tipRect.height - offset;
        left = rect.left + rect.width / 2 - tipRect.width / 2;
    }

    this.renderer.setStyle(tip, 'top', `${top}px`);
    this.renderer.setStyle(tip, 'left', `${left}px`);
  }

  ngOnDestroy() { this.hide(); }
}
