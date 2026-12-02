import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MagicMcqQuizRunnerComponent } from './mcq-quiz-runner.component';

describe('MagicMcqQuizRunnerComponent', () => {
  it("renders signal label input", () => {
    TestBed.configureTestingModule({ imports: [MagicMcqQuizRunnerComponent] });
    const fixture = TestBed.createComponent(MagicMcqQuizRunnerComponent);
    fixture.componentRef.setInput('label', 'Angular Ready');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Angular Ready');
  });
});
