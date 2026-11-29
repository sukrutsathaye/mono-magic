import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MagicShowcaseCatalogComponent } from './showcase-catalog.component';

describe('MagicShowcaseCatalogComponent', () => {
  it("renders signal label input", () => {
    TestBed.configureTestingModule({ imports: [MagicShowcaseCatalogComponent] });
    const fixture = TestBed.createComponent(MagicShowcaseCatalogComponent);
    fixture.componentRef.setInput('label', 'Angular Ready');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Angular Ready');
  });
});
