import {
  Component, input, computed, signal, OnDestroy,
  ElementRef, ViewChild, TemplateRef, ViewContainerRef,
} from '@angular/core';
import { Overlay, OverlayRef, OverlayModule, ConnectedPosition } from '@angular/cdk/overlay';
import { TemplatePortal, PortalModule } from '@angular/cdk/portal';
import { PIcon } from '@primeicons/angular/p-icon';
import { AppTooltip } from '../tooltip/tooltip.directive';

type ViewMode = 'day' | 'month' | 'year';

export interface CalCell {
  day: number;
  curr: boolean;
  date: Date;
}

@Component({
  selector: 'app-datetime-field',
  imports: [OverlayModule, PortalModule, PIcon, AppTooltip],
  templateUrl: './datetime-field.html',
})
export class DatetimeField implements OnDestroy {
  field           = input.required<any>();
  label           = input<string>();
  placeholder     = input<string>('Seleccionar fecha y hora');
  tooltip         = input<string>();
  tooltipPosition = input<'top' | 'bottom' | 'left' | 'right'>('top');
  disabled        = input<boolean>(false);
  showTime        = input<boolean>(true);
  minuteStep      = input<number>(1);

  @ViewChild('trigger')  triggerEl!: ElementRef;
  @ViewChild('calPanel') calPanel!: TemplateRef<any>;

  isOpen   = signal(false);
  viewMode = signal<ViewMode>('day');
  viewYear  = signal(new Date().getFullYear());
  viewMonth = signal(new Date().getMonth());

  selYear   = signal<number | null>(null);
  selMonth  = signal<number | null>(null);
  selDay    = signal<number | null>(null);
  selHour   = signal(0);
  selMin    = signal(0);

  private overlayRef: OverlayRef | null = null;
  private readonly today = new Date();

  readonly MONTHS = [
    'Enero','Febrero','Marzo','Abril','Mayo','Junio',
    'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre',
  ];
  readonly MONTHS_SHORT = [
    'Ene','Feb','Mar','Abr','May','Jun',
    'Jul','Ago','Sep','Oct','Nov','Dic',
  ];
  readonly DAYS = ['Lu','Ma','Mi','Ju','Vi','Sa','Do'];

  readonly fieldErrors = computed(() => {
    const fieldState = this.field()?.();
    if (!fieldState?.touched()) return null;
    const errors = fieldState.errors();
    return errors.length > 0 ? errors : null;
  });

  readonly displayValue = computed<string>(() => {
    const v: string | null = this.field()?.()?.value?.() ?? null;
    if (!v) return '';
    const d = this.parseValue(v);
    return isNaN(d.getTime()) ? v : this.fmtDisplay(d);
  });

  readonly calWeeks = computed<CalCell[][]>(() => {
    const y = this.viewYear(), m = this.viewMonth();
    const firstDow    = (new Date(y, m, 1).getDay() + 6) % 7; // Lu = 0
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const daysInPrev  = new Date(y, m, 0).getDate();
    const cells: CalCell[] = [];

    for (let i = firstDow - 1; i >= 0; i--)
      cells.push({ day: daysInPrev - i, curr: false, date: new Date(y, m - 1, daysInPrev - i) });

    for (let d = 1; d <= daysInMonth; d++)
      cells.push({ day: d, curr: true, date: new Date(y, m, d) });

    for (let d = 1; cells.length < 42; d++)
      cells.push({ day: d, curr: false, date: new Date(y, m + 1, d) });

    const weeks: CalCell[][] = [];
    for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
    return weeks;
  });

  // 12 años: 1 anterior a la década + 10 de la década + 1 siguiente
  readonly yearRange = computed<number[]>(() => {
    const decade = Math.floor(this.viewYear() / 10) * 10;
    return Array.from({ length: 12 }, (_, i) => decade - 1 + i);
  });

  constructor(private overlay: Overlay, private vcr: ViewContainerRef) {}

  // ─── Overlay ─────────────────────────────────────────────────────

  toggle() {
    if (this.disabled()) return;
    this.isOpen() ? this.close() : this.open();
  }

  open() {
    if (this.overlayRef) return;
    this.syncFromField();
    const positions: ConnectedPosition[] = [
      { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top',    offsetY:  4 },
      { originX: 'start', originY: 'top',    overlayX: 'start', overlayY: 'bottom', offsetY: -4 },
      { originX: 'end',   originY: 'bottom', overlayX: 'end',   overlayY: 'top',    offsetY:  4 },
    ];
    this.overlayRef = this.overlay.create({
      hasBackdrop: true,
      backdropClass: 'cdk-overlay-transparent-backdrop',
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
      positionStrategy: this.overlay.position()
        .flexibleConnectedTo(this.triggerEl)
        .withPositions(positions)
        .withPush(true),
    });
    this.overlayRef.attach(new TemplatePortal(this.calPanel, this.vcr));
    this.overlayRef.backdropClick().subscribe(() => this.close());
    this.isOpen.set(true);
  }

  close() {
    this.overlayRef?.dispose();
    this.overlayRef = null;
    this.isOpen.set(false);
    this.viewMode.set('day');
    this.field()?.()?.markAsTouched();
  }

  // ─── Sync con el form field ───────────────────────────────────────

  private parseValue(v: string): Date {
    // Date-only strings (YYYY-MM-DD) are parsed as UTC by spec; force local time.
    return v.length === 10 ? new Date(`${v}T00:00:00`) : new Date(v);
  }

  private syncFromField() {
    const v: string | null = this.field()?.()?.value?.() ?? null;
    const d = v ? this.parseValue(v) : null;
    if (d && !isNaN(d.getTime())) {
      this.viewYear.set(d.getFullYear());
      this.viewMonth.set(d.getMonth());
      this.selYear.set(d.getFullYear());
      this.selMonth.set(d.getMonth());
      this.selDay.set(d.getDate());
      this.selHour.set(d.getHours());
      this.selMin.set(d.getMinutes());
    } else {
      const now = new Date();
      this.viewYear.set(now.getFullYear());
      this.viewMonth.set(now.getMonth());
      this.selYear.set(null);
      this.selMonth.set(null);
      this.selDay.set(null);
      this.selHour.set(now.getHours());
      this.selMin.set(Math.round(now.getMinutes() / this.minuteStep()) * this.minuteStep() % 60);
    }
  }

  private commit() {
    const y = this.selYear(), mo = this.selMonth(), d = this.selDay();
    if (y === null || mo === null || d === null) return;
    const p  = (n: number) => String(n).padStart(2, '0');
    const v  = this.showTime()
      ? `${y}-${p(mo + 1)}-${p(d)} ${p(this.selHour())}:${p(this.selMin())}`
      : `${y}-${p(mo + 1)}-${p(d)}`;
    this.field()?.()?.value?.set(v);
  }

  // ─── Navegación del calendario ────────────────────────────────────

  prevMonth() {
    if (this.viewMonth() === 0) { this.viewMonth.set(11); this.viewYear.update(y => y - 1); }
    else this.viewMonth.update(m => m - 1);
  }

  nextMonth() {
    if (this.viewMonth() === 11) { this.viewMonth.set(0); this.viewYear.update(y => y + 1); }
    else this.viewMonth.update(m => m + 1);
  }

  prevYear()   { this.viewYear.update(y => y - 1); }
  nextYear()   { this.viewYear.update(y => y + 1); }
  prevDecade() { this.viewYear.update(y => y - 10); }
  nextDecade() { this.viewYear.update(y => y + 10); }

  // ─── Selección ────────────────────────────────────────────────────

  selectDay(cell: CalCell) {
    if (!cell.curr) {
      cell.date < new Date(this.viewYear(), this.viewMonth(), 1)
        ? this.prevMonth()
        : this.nextMonth();
    }
    this.selYear.set(cell.date.getFullYear());
    this.selMonth.set(cell.date.getMonth());
    this.selDay.set(cell.date.getDate());
    this.commit();
    if (!this.showTime()) this.close();
  }

  selectMonth(m: number) { this.viewMonth.set(m); this.viewMode.set('day'); }
  selectYear(y: number)  { this.viewYear.set(y);  this.viewMode.set('month'); }

  setNow() {
    const n = new Date();
    this.viewYear.set(n.getFullYear()); this.viewMonth.set(n.getMonth());
    this.selYear.set(n.getFullYear());  this.selMonth.set(n.getMonth());
    this.selDay.set(n.getDate());
    this.selHour.set(n.getHours());
    this.selMin.set(Math.round(n.getMinutes() / this.minuteStep()) * this.minuteStep() % 60);
    this.commit();
  }

  clear() {
    this.field()?.()?.value?.set(null);
    this.selYear.set(null); this.selMonth.set(null); this.selDay.set(null);
    this.close();
  }

  accept() { this.commit(); this.close(); }

  // ─── Control de hora ─────────────────────────────────────────────

  addHour(d: number) {
    this.selHour.update(h => (h + d + 24) % 24);
    this.commit();
  }

  addMin(d: number) {
    const next = this.selMin() + d * this.minuteStep();
    if      (next < 0)  { this.selMin.set(60 + next); this.addHour(-1); return; }
    else if (next >= 60) { this.selMin.set(next - 60); this.addHour(1);  return; }
    else { this.selMin.set(next); this.commit(); }
  }

  onHourType(e: Event) {
    const v = parseInt((e.target as HTMLInputElement).value, 10);
    if (!isNaN(v) && v >= 0 && v <= 23) { this.selHour.set(v); this.commit(); }
    else (e.target as HTMLInputElement).value = this.pad(this.selHour()); // revert
  }

  onMinType(e: Event) {
    const v = parseInt((e.target as HTMLInputElement).value, 10);
    if (!isNaN(v) && v >= 0 && v <= 59) { this.selMin.set(v); this.commit(); }
    else (e.target as HTMLInputElement).value = this.pad(this.selMin()); // revert
  }

  // ─── State helpers ────────────────────────────────────────────────

  isSelDay(cell: CalCell): boolean {
    return cell.curr
      && this.selYear()  === this.viewYear()
      && this.selMonth() === this.viewMonth()
      && this.selDay()   === cell.day;
  }

  isToday(cell: CalCell): boolean {
    return cell.date.getFullYear() === this.today.getFullYear()
      && cell.date.getMonth()     === this.today.getMonth()
      && cell.date.getDate()      === this.today.getDate();
  }

  isSelMonth(m: number): boolean {
    return this.selMonth() === m && this.selYear() === this.viewYear();
  }

  isCurrentMonth(m: number): boolean {
    return this.today.getMonth() === m && this.today.getFullYear() === this.viewYear();
  }

  isSelYear(y: number): boolean  { return this.selYear() === y; }
  isCurrentYear(y: number): boolean { return this.today.getFullYear() === y; }

  hasValue(): boolean { return this.selDay() !== null; }

  // ─── Formato ─────────────────────────────────────────────────────

  fmtDisplay(d: Date): string {
    const p   = (n: number) => String(n).padStart(2, '0');
    const day = p(d.getDate());
    const mon = this.MONTHS_SHORT[d.getMonth()];
    const yr  = d.getFullYear();
    if (!this.showTime()) return `${day} ${mon} ${yr}`;
    return `${day} ${mon} ${yr}  ${p(d.getHours())}:${p(d.getMinutes())}`;
  }

  pad(n: number): string { return String(n).padStart(2, '0'); }

  ngOnDestroy() { this.close(); }
}
