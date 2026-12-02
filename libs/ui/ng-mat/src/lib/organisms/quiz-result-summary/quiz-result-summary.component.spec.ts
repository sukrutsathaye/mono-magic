import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MagicQuizResultSummaryComponent } from './quiz-result-summary.component';

describe('MagicQuizResultSummaryComponent', () => {
  it("renders signal label input", () => {
    TestBed.configureTestingModule({ imports: [MagicQuizResultSummaryComponent] });
    const fixture = TestBed.createComponent(MagicQuizResultSummaryComponent);
    fixture.componentRef.setInput('label', 'Angular Ready');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Angular Ready');
  });
});
