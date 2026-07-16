import {
  Component,
  ViewContainerRef,
  ViewChild,
  ElementRef,
  input,
  output,
  computed,
  signal,
  effect,
  contentChild,
  TemplateRef,
  OnDestroy,
  ChangeDetectionStrategy,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Overlay, OverlayRef, OverlayModule, ConnectedPosition } from '@angular/cdk/overlay';
import { TemplatePortal, PortalModule } from '@angular/cdk/portal';
import { PIcon } from '@primeicons/angular/p-icon';
import { AppTooltip } from '../tooltip/tooltip.directive';

@Component({
  selector: 'app-autocomplete',
  imports: [NgTemplateOutlet, OverlayModule, PortalModule, PIcon, AppTooltip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './autocomplete.html',
  styleUrl: './autocomplete.css',
})
export class Autocomplete<T = any> implements OnDestroy {
  field = input.required<any>();
  options = input.required<T[]>();
  optionLabel = input<string>('label');
  optionValue = input<string | null>(null);

  label = input<string>();
  placeholder = input<string>('Buscar...');
  tooltip = input<string>();
  tooltipPosition = input<'top' | 'bottom' | 'left' | 'right'>('top');
  disabled = input<boolean>(false);

  minLength = input<number>(1);
  delay = input<number>(0);
  forceSelection = input<boolean>(false);
  completeOnFocus = input<boolean>(false);
  inputId = input<string>(`app-autocomplete-${Math.random().toString(36).slice(2, 9)}`);
  inputStyleClass = input<string>('');

  itemTpl = contentChild<TemplateRef<any>>('item');
  headerTpl = contentChild<TemplateRef<any>>('header');
  footerTpl = contentChild<TemplateRef<any>>('footer');
  emptyTpl = contentChild<TemplateRef<any>>('empty');
  loaderTpl = contentChild<TemplateRef<any>>('loader');

  onSelect = output<T>();
  onUnselect = output<any>();
  onChange = output<any>();
  onComplete = output<string>();
  onKeyUp = output<KeyboardEvent>();
  onFocus = output<FocusEvent>();
  onBlur = output<FocusEvent>();
  onClear = output<void>();

  @ViewChild('trigger', { static: true }) triggerEl!: ElementRef<HTMLElement>;
  @ViewChild('dropdownPanel', { static: true }) dropdownPanel!: TemplateRef<any>;

  isOpen = signal(false);
  searchTerm = signal<string>('');
  highlightedIndex = signal<number>(-1);
  loading = signal<boolean>(false);

  private overlayRef: OverlayRef | null = null;
  private debounceTimer: ReturnType<typeof setTimeout> | null = null;

  readonly currentValue = computed<any>(() => this.field()?.()?.value?.() ?? null);

  readonly selectedOption = computed<T | null>(() => {
    const value = this.currentValue();
    if (value === null || value === undefined || value === '') return null;
    return this.options().find(opt => {
      const optVal = this.getOptionValue(opt);
      return JSON.stringify(optVal) === JSON.stringify(value);
    }) ?? null;
  });

  readonly filteredOptions = computed<T[]>(() => {
    const term = this.searchTerm().trim().toLowerCase();
    if (!term) return this.options();
    return this.options().filter(opt =>
      this.getLabel(opt).toLowerCase().includes(term)
    );
  });

  readonly fieldErrors = computed(() => {
    const fieldState = this.field()?.();
    if (!fieldState?.touched()) return null;
    const errors = fieldState.errors();
    return errors.length > 0 ? errors : null;
  });

  constructor(
    private overlay: Overlay,
    private vcr: ViewContainerRef,
  ) {
    effect(() => {
      const opt = this.selectedOption();
      this.searchTerm.set(opt ? this.getLabel(opt) : '');
    });
  }

  getLabel(option: T): string {
    if (option === null || option === undefined) return '';
    const key = this.optionLabel();
    const value = (option as any)[key];
    return value !== undefined && value !== null ? String(value) : String(option);
  }

  getOptionValue(option: T): any {
    if (!this.optionValue()) return option;
    return (option as any)[this.optionValue()!];
  }

  highlightMatch(text: string): Array<{ text: string; match: boolean }> {
    const term = this.searchTerm().trim();
    if (!term) return [{ text, match: false }];
    const lowerText = text.toLowerCase();
    const lowerTerm = term.toLowerCase();
    const parts: Array<{ text: string; match: boolean }> = [];
    let i = 0;
    while (i < text.length) {
      const idx = lowerText.indexOf(lowerTerm, i);
      if (idx === -1) {
        parts.push({ text: text.slice(i), match: false });
        break;
      }
      if (idx > i) parts.push({ text: text.slice(i, idx), match: false });
      parts.push({ text: text.slice(idx, idx + term.length), match: true });
      i = idx + term.length;
    }
    return parts;
  }

  onInputChange(event: Event) {
    if (this.disabled()) return;
    const value = (event.target as HTMLInputElement).value;
    this.searchTerm.set(value);

    if (this.forceSelection()) {
      this.field()?.()?.value?.set(null);
      this.onChange.emit(null);
    }

    if (this.delay() > 0) {
      if (this.debounceTimer) clearTimeout(this.debounceTimer);
      this.debounceTimer = setTimeout(() => this.triggerSearch(value), this.delay());
    } else {
      this.triggerSearch(value);
    }
  }

  private triggerSearch(term: string) {
    this.onComplete.emit(term);
    if (term.length >= this.minLength()) {
      this.highlightedIndex.set(this.filteredOptions().length > 0 ? 0 : -1);
      if (!this.isOpen()) this.open();
    } else if (this.isOpen()) {
      this.close();
    }
  }

  onInputFocus(event: FocusEvent) {
    this.onFocus.emit(event);
    if (this.disabled()) return;
    if (this.completeOnFocus() && this.filteredOptions().length > 0) {
      this.open();
      this.highlightedIndex.set(0);
    }
  }

  onInputBlur(event: FocusEvent) {
    this.onBlur.emit(event);
    setTimeout(() => {
      if (this.isOpen()) this.close();
      if (this.forceSelection() && !this.selectedOption()) {
        this.field()?.()?.value?.set(null);
        this.searchTerm.set('');
        this.onChange.emit(null);
      }
    }, 150);
  }

  onKeyDown(event: KeyboardEvent) {
    if (this.disabled()) return;
    this.onKeyUp.emit(event);

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!this.isOpen()) {
        this.open();
        this.highlightedIndex.set(this.filteredOptions().length > 0 ? 0 : -1);
        return;
      }
      const max = this.filteredOptions().length - 1;
      if (max < 0) return;
      this.highlightedIndex.update(i => (i >= max ? 0 : i + 1));
      this.scrollHighlightedIntoView();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!this.isOpen()) {
        this.open();
        this.highlightedIndex.set(this.filteredOptions().length - 1);
        return;
      }
      const max = this.filteredOptions().length - 1;
      if (max < 0) return;
      this.highlightedIndex.update(i => (i <= 0 ? max : i - 1));
      this.scrollHighlightedIntoView();
    } else if (event.key === 'Enter') {
      if (this.isOpen() && this.highlightedIndex() >= 0) {
        event.preventDefault();
        this.selectOption(this.filteredOptions()[this.highlightedIndex()]);
      }
    } else if (event.key === 'Escape') {
      if (this.isOpen()) {
        event.preventDefault();
        this.close();
      }
    } else if (event.key === 'Tab') {
      if (this.isOpen()) this.close();
    }
  }

  private scrollHighlightedIntoView() {
    setTimeout(() => {
      const el = this.triggerEl.nativeElement.querySelector('.ac-highlighted');
      if (el) el.scrollIntoView({ block: 'nearest' });
    });
  }

  open() {
    if (this.disabled() || this.overlayRef) return;
    const positions: ConnectedPosition[] = [
      { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 2 },
      { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -2 },
    ];
    this.overlayRef = this.overlay.create({
      hasBackdrop: true,
      backdropClass: 'cdk-overlay-transparent-backdrop',
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
      positionStrategy: this.overlay.position()
        .flexibleConnectedTo(this.triggerEl)
        .withPositions(positions)
        .withPush(false),
      width: this.triggerEl.nativeElement.offsetWidth,
    });
    this.overlayRef.attach(new TemplatePortal(this.dropdownPanel, this.vcr));
    this.overlayRef.backdropClick().subscribe(() => this.close());
    this.isOpen.set(true);
  }

  close() {
    this.overlayRef?.dispose();
    this.overlayRef = null;
    this.isOpen.set(false);
    this.highlightedIndex.set(-1);
    this.field()?.()?.markAsTouched();
  }

  selectOption(option: T) {
    const value = this.getOptionValue(option);
    this.field()?.()?.value?.set(value);
    this.searchTerm.set(this.getLabel(option));
    this.onSelect.emit(option);
    this.onChange.emit(value);
    this.close();
  }

  clear(event?: MouseEvent) {
    if (event) event.stopPropagation();
    if (this.disabled()) return;
    this.field()?.()?.value?.set(null);
    this.searchTerm.set('');
    this.onUnselect.emit(this.currentValue());
    this.onChange.emit(null);
    this.onClear.emit();
    if (this.isOpen()) this.close();
  }

  setHovered(index: number) {
    this.highlightedIndex.set(index);
  }

  isHighlighted(index: number): boolean {
    return this.highlightedIndex() === index;
  }

  ngOnDestroy() {
    if (this.debounceTimer) clearTimeout(this.debounceTimer);
    this.close();
  }
}
