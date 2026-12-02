import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MagicTopicIngestionPanelComponent } from './topic-ingestion-panel.component';

describe('MagicTopicIngestionPanelComponent', () => {
  it("renders signal label input", () => {
    TestBed.configureTestingModule({ imports: [MagicTopicIngestionPanelComponent] });
    const fixture = TestBed.createComponent(MagicTopicIngestionPanelComponent);
    fixture.componentRef.setInput('label', 'Angular Ready');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Angular Ready');
  });
});
