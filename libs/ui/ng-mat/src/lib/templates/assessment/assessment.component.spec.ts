import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MagicAssessmentComponent } from './assessment.component';

describe('MagicAssessmentComponent', () => {
  it("renders signal label input", () => {
    TestBed.configureTestingModule({ imports: [MagicAssessmentComponent] });
    const fixture = TestBed.createComponent(MagicAssessmentComponent);
    fixture.componentRef.setInput('label', 'Angular Ready');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Angular Ready');
  });
});
