import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MagicKeywordCurationDeckComponent } from './keyword-curation-deck.component';

describe('MagicKeywordCurationDeckComponent', () => {
  it("renders signal label input", () => {
    TestBed.configureTestingModule({ imports: [MagicKeywordCurationDeckComponent] });
    const fixture = TestBed.createComponent(MagicKeywordCurationDeckComponent);
    fixture.componentRef.setInput('label', 'Angular Ready');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Angular Ready');
  });
});
