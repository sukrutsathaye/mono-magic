import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MagicSubjectiveQuizRunnerComponent } from './subjective-quiz-runner.component';

describe('MagicSubjectiveQuizRunnerComponent', () => {
  it("renders signal label input", () => {
    TestBed.configureTestingModule({ imports: [MagicSubjectiveQuizRunnerComponent] });
    const fixture = TestBed.createComponent(MagicSubjectiveQuizRunnerComponent);
    fixture.componentRef.setInput('label', 'Angular Ready');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Angular Ready');
  });
});
