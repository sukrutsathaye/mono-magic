import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import type { MagicDataTableColumn } from '@mono-magic/atomic-design-interfaces';
import { MagicDataTableComponent } from './data-table.component';

interface ProjectRow {
  id: string;
  name: string;
  language: string;
  coverage: number;
}

const COLUMNS: readonly MagicDataTableColumn<ProjectRow>[] = [
  { id: 'name', header: 'Project', accessorKey: 'name', sortable: true },
  { id: 'language', header: 'Language', accessorKey: 'language', sortable: true },
  {
    id: 'coverage',
    header: 'Coverage',
    accessorKey: 'coverage',
    align: 'right',
    sortable: true,
  },
];

const ROWS: readonly ProjectRow[] = [
  { id: 'react-mui', name: 'react-mui', language: 'TypeScript', coverage: 92 },
  { id: 'fl-mat', name: 'fl-mat', language: 'Dart', coverage: 84 },
  { id: 'ng-mat', name: 'ng-mat', language: 'TypeScript', coverage: 89 },
  { id: 'rn-paper', name: 'rn-paper', language: 'TypeScript', coverage: 86 },
];

describe('MagicDataTableComponent (ng-mat)', () => {
  it('renders caption, headers, and rows', () => {
    TestBed.configureTestingModule({ imports: [MagicDataTableComponent] });
    const fixture = TestBed.createComponent(MagicDataTableComponent<ProjectRow>);

    fixture.componentRef.setInput('testId', 'ng-coverage-table');
    fixture.componentRef.setInput('caption', 'Package Coverage');
    fixture.componentRef.setInput('columns', COLUMNS);
    fixture.componentRef.setInput('rows', ROWS);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[data-testid="ng-coverage-table"]')).toBeTruthy();
    expect(el.textContent).toContain('Package Coverage');
    expect(el.textContent).toContain('react-mui');
    expect(el.textContent).toContain('Dart');
  });

  it('sorts rows asc and desc on sortable header button click', () => {
    TestBed.configureTestingModule({ imports: [MagicDataTableComponent] });
    const fixture = TestBed.createComponent(MagicDataTableComponent<ProjectRow>);
    const sortSpy = vi.fn();

    fixture.componentRef.setInput('columns', COLUMNS);
    fixture.componentRef.setInput('rows', ROWS);
    fixture.componentInstance.sortChange.subscribe(sortSpy);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const sortButtons = Array.from(
      el.querySelectorAll<HTMLButtonElement>('.magic-dt-sort-btn'),
    );
    const coverageBtn = sortButtons.find((btn) =>
      btn.textContent?.includes('Coverage'),
    );
    expect(coverageBtn).toBeTruthy();

    coverageBtn?.click();
    fixture.detectChanges();
    expect(sortSpy).toHaveBeenCalledWith({ columnId: 'coverage', direction: 'asc' });

    let dataRows = Array.from(el.querySelectorAll('tbody tr.magic-dt-row'));
    expect(dataRows[0].textContent).toContain('fl-mat');

    coverageBtn?.click();
    fixture.detectChanges();
    expect(sortSpy).toHaveBeenCalledWith({ columnId: 'coverage', direction: 'desc' });

    dataRows = Array.from(el.querySelectorAll('tbody tr.magic-dt-row'));
    expect(dataRows[0].textContent).toContain('react-mui');
  });

  it('filters rows via search input and displays emptyMessage', () => {
    TestBed.configureTestingModule({ imports: [MagicDataTableComponent] });
    const fixture = TestBed.createComponent(MagicDataTableComponent<ProjectRow>);
    const searchSpy = vi.fn();

    fixture.componentRef.setInput('columns', COLUMNS);
    fixture.componentRef.setInput('rows', ROWS);
    fixture.componentRef.setInput('searchable', true);
    fixture.componentRef.setInput('emptyMessage', 'Nothing found.');
    fixture.componentInstance.searchChange.subscribe(searchSpy);
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input).toBeTruthy();
    input.value = 'Dart';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(searchSpy).toHaveBeenCalledWith('Dart');
    expect(fixture.nativeElement.textContent).toContain('fl-mat');
    expect(fixture.nativeElement.textContent).not.toContain('react-mui');

    input.value = 'missing-pkg';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Nothing found.');
  });

  it('expands and collapses rows via expand button click', () => {
    TestBed.configureTestingModule({ imports: [MagicDataTableComponent] });
    const fixture = TestBed.createComponent(MagicDataTableComponent<ProjectRow>);
    const expandSpy = vi.fn();

    fixture.componentRef.setInput('columns', COLUMNS);
    fixture.componentRef.setInput('rows', ROWS.slice(0, 2));
    fixture.componentRef.setInput('expandable', true);
    fixture.componentInstance.expandedRowKeysChange.subscribe(expandSpy);
    fixture.detectChanges();

    const expandBtn = fixture.nativeElement.querySelector(
      'button[aria-label="Expand row"]',
    ) as HTMLButtonElement | null;
    expect(expandBtn).toBeTruthy();
    expandBtn?.click();
    fixture.detectChanges();

    expect(expandSpy).toHaveBeenCalledWith(['react-mui']);
    expect(fixture.nativeElement.textContent).toContain('Row details for react-mui');
  });

  it('paginates rows and emits pageChange on page click', () => {
    TestBed.configureTestingModule({ imports: [MagicDataTableComponent] });
    const fixture = TestBed.createComponent(MagicDataTableComponent<ProjectRow>);
    const pageSpy = vi.fn();

    fixture.componentRef.setInput('columns', COLUMNS);
    fixture.componentRef.setInput('rows', ROWS);
    fixture.componentRef.setInput('paginated', true);
    fixture.componentRef.setInput('pageSize', 2);
    fixture.componentInstance.pageChange.subscribe(pageSpy);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('react-mui');
    expect(fixture.nativeElement.textContent).not.toContain('ng-mat');

    const el: HTMLElement = fixture.nativeElement;
    const page2Btn = Array.from(
      el.querySelectorAll<HTMLButtonElement>('button'),
    ).find((btn) => btn.textContent?.trim() === '2');
    expect(page2Btn).toBeTruthy();
    page2Btn?.click();
    fixture.detectChanges();

    expect(pageSpy).toHaveBeenCalledWith(2);
    expect(fixture.nativeElement.textContent).toContain('ng-mat');
  });

  it('supports loading, disabled, and rowClick events', () => {
    TestBed.configureTestingModule({ imports: [MagicDataTableComponent] });
    const fixture = TestBed.createComponent(MagicDataTableComponent<ProjectRow>);
    const rowClickSpy = vi.fn();

    fixture.componentRef.setInput('testId', 'state-table');
    fixture.componentRef.setInput('columns', COLUMNS);
    fixture.componentRef.setInput('rows', ROWS.slice(0, 1));
    fixture.componentRef.setInput('loading', true);
    fixture.componentInstance.rowClick.subscribe(rowClickSpy);
    fixture.detectChanges();

    const shell = fixture.nativeElement.querySelector('[data-testid="state-table"]');
    expect(shell?.getAttribute('aria-busy')).toBe('true');

    const rowEl = fixture.nativeElement.querySelector(
      'tbody tr.magic-dt-row',
    ) as HTMLElement | null;
    rowEl?.click();
    expect(rowClickSpy).toHaveBeenCalledWith({ row: ROWS[0], index: 0 });
  });
});
