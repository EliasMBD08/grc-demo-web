import {
  Component, input, computed, signal, contentChild, TemplateRef,
  ElementRef, ViewChild, OnDestroy, ViewContainerRef,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Overlay, OverlayRef, OverlayModule, ConnectedPosition } from '@angular/cdk/overlay';
import { TemplatePortal, PortalModule } from '@angular/cdk/portal';
import { PIcon } from '@primeicons/angular/p-icon';
import { AppTooltip } from '../tooltip/tooltip.directive';
import { SearchBy, matchesSearch } from '../types/search.types';

@Component({
  selector: 'app-select-field',
  imports: [NgTemplateOutlet, OverlayModule, PortalModule, PIcon, AppTooltip],
  templateUrl: './select-field.html',
})
export class SelectField<T = any> implements OnDestroy {
  // Form integration
  field = input.required<any>();

  // Options
  options       = input.required<T[]>();
  optionLabel   = input<string>('label');
  optionValue   = input<string | null>(null);
  searchable    = input<boolean>(false);
  searchPlaceholder = input<string>('Buscar…');
  searchBy      = input<SearchBy<T> | string>('label');
  clearable     = input<boolean>(false);

  // Visual
  label           = input<string>();
  placeholder     = input<string>('Seleccionar...');
  tooltip         = input<string>();
  tooltipPosition = input<'top' | 'bottom' | 'left' | 'right'>('top');
  disabled        = input<boolean>(false);

  // Content slots (mismo API que PrimeNG p-select)
  itemTpl         = contentChild<TemplateRef<any>>('item');
  selectedItemTpl = contentChild<TemplateRef<any>>('selectedItem');
  headerTpl       = contentChild<TemplateRef<any>>('header');
  footerTpl       = contentChild<TemplateRef<any>>('footer');
  dropdownIconTpl = contentChild<TemplateRef<any>>('dropdownicon');

  @ViewChild('trigger')       triggerEl!: ElementRef;
  @ViewChild('dropdownPanel') dropdownPanel!: TemplateRef<any>;
  @ViewChild('searchInput')   searchInputRef?: ElementRef<HTMLInputElement>;

  isOpen = signal(false);
  searchTerm = signal('');
  focusedIndex = signal(0);
  private overlayRef: OverlayRef | null = null;

  readonly fieldErrors = computed(() => {
    const fieldState = this.field()?.();
    if (!fieldState?.touched()) return null;
    const errors = fieldState.errors();
    return errors.length > 0 ? errors : null;
  });

  readonly selectedOption = computed<T | null>(() => {
    const value = this.field()?.()?.value?.() ?? null;
    if (value === null || value === undefined) return null;
    return this.filteredOptions().find(opt => {
      const optVal = this.optionValue() ? (opt as any)[this.optionValue()!] : opt;
      return JSON.stringify(optVal) === JSON.stringify(value);
    }) ?? null;
  });

  readonly filteredOptions = computed<T[]>(() => {
    const term = this.searchTerm().toLowerCase().trim();
    if (!term) return this.options();
    const by = this.searchBy() as SearchBy<T>;
    return this.options().filter(opt => matchesSearch(opt, term, by));
  });

  readonly hasValue = computed(() => {
    const v = this.field()?.()?.value?.();
    return v !== null && v !== undefined;
  });

  constructor(private overlay: Overlay, private vcr: ViewContainerRef) {}

  getLabel(option: T): string {
    if (!option) return '';
    return (option as any)[this.optionLabel()] ?? String(option);
  }

  getOptionValue(option: T): any {
    if (!this.optionValue()) return option;
    return (option as any)[this.optionValue()!];
  }

  toggle() {
    if (this.disabled()) return;
    this.isOpen() ? this.close() : this.open();
  }

  open() {
    if (this.overlayRef) return;
    const positions: ConnectedPosition[] = [
      { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top',    offsetY:  2 },
      { originX: 'start', originY: 'top',    overlayX: 'start', overlayY: 'bottom', offsetY: -2 },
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
    this.searchTerm.set('');
    this.focusedIndex.set(0);
    this.isOpen.set(true);

    if (this.searchable()) {
      setTimeout(() => {
        if (this.isOpen()) this.searchInputRef?.nativeElement?.focus();
      }, 0);
    }
  }

  close() {
    this.overlayRef?.dispose();
    this.overlayRef = null;
    this.searchTerm.set('');
    this.focusedIndex.set(0);
    this.isOpen.set(false);
    this.field()?.()?.markAsTouched();
  }

  selectOption(option: T) {
    this.field()?.()?.value?.set(this.getOptionValue(option));
    this.close();
  }

  clearSelection() {
    this.field()?.()?.value?.set(null);
    this.close();
  }

  onSearchInput(event: Event) {
    this.searchTerm.set((event.target as HTMLInputElement).value);
    this.focusedIndex.set(0);
  }

  clearSearch() {
    this.searchTerm.set('');
    this.focusedIndex.set(0);
    queueMicrotask(() => this.searchInputRef?.nativeElement?.focus());
  }

  onSearchKeydown(event: KeyboardEvent) {
    const visible = this.filteredOptions();
    const max = visible.length - 1;

    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault();
        if (max < 0) return;
        this.focusedIndex.update(i => (i < max ? i + 1 : 0));
        this.scrollFocusedIntoView();
        break;
      }
      case 'ArrowUp': {
        event.preventDefault();
        if (max < 0) return;
        this.focusedIndex.update(i => (i > 0 ? i - 1 : max));
        this.scrollFocusedIntoView();
        break;
      }
      case 'Enter': {
        event.preventDefault();
        const opt = visible[this.focusedIndex()];
        if (opt) this.selectOption(opt);
        break;
      }
      case 'Escape': {
        event.preventDefault();
        this.close();
        break;
      }
      case 'Tab': {
        this.close();
        break;
      }
    }
  }

  onTriggerKeydown(event: KeyboardEvent) {
    if (this.disabled()) return;
    switch (event.key) {
      case 'Enter':
      case ' ':
        event.preventDefault();
        this.toggle();
        break;
      case 'Escape':
        if (this.isOpen()) {
          event.preventDefault();
          this.close();
        }
        break;
    }
  }

  private scrollFocusedIntoView() {
    queueMicrotask(() => {
      const panel = document.querySelector<HTMLElement>('.select-field-panel[data-open="true"]');
      if (!panel) return;
      const item = panel.querySelector<HTMLElement>(`[data-idx="${this.focusedIndex()}"]`);
      item?.scrollIntoView({ block: 'nearest' });
    });
  }

  ngOnDestroy() { this.close(); }
}
