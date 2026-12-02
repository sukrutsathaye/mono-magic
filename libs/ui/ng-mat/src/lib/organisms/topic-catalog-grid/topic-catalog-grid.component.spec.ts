import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MagicTopicCatalogGridComponent } from './topic-catalog-grid.component';

describe('MagicTopicCatalogGridComponent', () => {
  it("renders signal label input", () => {
    TestBed.configureTestingModule({ imports: [MagicTopicCatalogGridComponent] });
    const fixture = TestBed.createComponent(MagicTopicCatalogGridComponent);
    fixture.componentRef.setInput('label', 'Angular Ready');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Angular Ready');
  });
});
