import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MagicQuestionCurationPanelComponent } from './question-curation-panel.component';

describe('MagicQuestionCurationPanelComponent', () => {
  it("renders signal label input", () => {
    TestBed.configureTestingModule({ imports: [MagicQuestionCurationPanelComponent] });
    const fixture = TestBed.createComponent(MagicQuestionCurationPanelComponent);
    fixture.componentRef.setInput('label', 'Angular Ready');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Angular Ready');
  });
});
