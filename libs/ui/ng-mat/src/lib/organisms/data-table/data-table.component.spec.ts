import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MagicDataTableComponent } from './data-table.component';

describe('MagicDataTableComponent', () => {
  it("renders signal label input", () => {
    TestBed.configureTestingModule({ imports: [MagicDataTableComponent] });
    const fixture = TestBed.createComponent(MagicDataTableComponent);
    fixture.componentRef.setInput('label', 'Angular Ready');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Angular Ready');
  });
});
