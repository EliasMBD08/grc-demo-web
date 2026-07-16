import {
  Component, input, output, signal, computed, ElementRef, ViewChild,
  OnDestroy, ViewContainerRef, TemplateRef,
} from '@angular/core';
import { Overlay, OverlayRef, OverlayModule, ConnectedPosition } from '@angular/cdk/overlay';
import { TemplatePortal, PortalModule } from '@angular/cdk/portal';
import { PIcon } from '@primeicons/angular/p-icon';
import { SearchBy, matchesSearch } from '../types/search.types';

export type FilterDropdownSize = 'sm' | 'md';

export interface FilterOption<T> {
  value: T | null;
  label: string;
  color?: string;
  icon?: string;
  disabled?: boolean;
}

@Component({
  selector: 'app-filter-dropdown',
  imports: [OverlayModule, PortalModule, PIcon],
  templateUrl: './filter-dropdown.html',
  styleUrl: './filter-dropdown.css',
})
export class FilterDropdown<T = unknown> implements OnDestroy {
  value            = input<T | null>(null);
  options          = input.required<FilterOption<T>[]>();
  label            = input<string>();
  placeholder      = input<string>('Todos');
  size             = input<FilterDropdownSize>('sm');
  clearable        = input<boolean>(true);
  disabled         = input<boolean>(false);
  showIcon         = input<boolean>(true);
  block            = input<boolean>(false);
  searchable       = input<boolean>(false);
  searchPlaceholder = input<string>('Buscar…');
  searchBy         = input<SearchBy<FilterOption<T>> | string>('label');

  valueChange = output<T | null>();
  opened      = output<void>();
  closed      = output<void>();

  @ViewChild('trigger')        triggerEl!: ElementRef<HTMLButtonElement>;
  @ViewChild('dropdownPanel')  dropdownPanel!: TemplateRef<HTMLElement>;
  @ViewChild('searchInput')    searchInputRef?: ElementRef<HTMLInputElement>;

  isOpen = signal(false);
  searchTerm = signal('');
  focusedIndex = signal(0);

  private overlayRef: OverlayRef | null = null;

  readonly selectedOption = computed<FilterOption<T> | null>(
    () => this.options().find(o => o.value === this.value()) ?? null
  );
  readonly hasValue     = computed(() => this.value() !== null);
  readonly displayLabel = computed(() => this.selectedOption()?.label ?? this.placeholder());

  readonly filteredOptions = computed<FilterOption<T>[]>(() => {
    const term = this.searchTerm().toLowerCase().trim();
    if (!term) return this.options();
    const by = this.searchBy() as SearchBy<FilterOption<T>>;
    return this.options().filter(opt => matchesSearch(opt, term, by));
  });

  readonly hasOptions = computed(() => this.filteredOptions().length > 0);

  constructor(
    private overlay: Overlay,
    private vcr: ViewContainerRef,
  ) {}

  ngOnDestroy() {
    this.close();
  }

  toggle() {
    if (this.disabled()) return;
    this.isOpen() ? this.close() : this.open();
  }

  open() {
    if (this.overlayRef) return;
    const positions: ConnectedPosition[] = [
      { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top',    offsetY:  4 },
      { originX: 'start', originY: 'top',    overlayX: 'start', overlayY: 'bottom', offsetY: -4 },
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
    this.opened.emit();

    if (this.searchable()) {
      setTimeout(() => {
        if (this.isOpen()) {
          this.searchInputRef?.nativeElement?.focus();
        }
      }, 0);
    }
  }

  close() {
    if (!this.overlayRef && !this.isOpen()) return;
    this.overlayRef?.dispose();
    this.overlayRef = null;
    this.searchTerm.set('');
    this.focusedIndex.set(0);
    if (this.isOpen()) {
      this.isOpen.set(false);
      this.closed.emit();
    }
  }

  selectOption(opt: FilterOption<T>) {
    if (opt.disabled) return;
    this.valueChange.emit(opt.value);
    this.close();
  }

  clear() {
    this.valueChange.emit(null);
    this.close();
  }

  onSearchInput(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.searchTerm.set(value);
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
        if (opt && !opt.disabled) this.selectOption(opt);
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
      const panel = document.querySelector<HTMLElement>('.filter-panel[data-open="true"]');
      if (!panel) return;
      const item = panel.querySelector<HTMLElement>(`[data-idx="${this.focusedIndex()}"]`);
      item?.scrollIntoView({ block: 'nearest' });
    });
  }

  trackByIndex(index: number) {
    return index;
  }
}
