import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MagicStudyReaderComponent } from './study-reader.component';

describe('MagicStudyReaderComponent', () => {
  it("renders signal label input", () => {
    TestBed.configureTestingModule({ imports: [MagicStudyReaderComponent] });
    const fixture = TestBed.createComponent(MagicStudyReaderComponent);
    fixture.componentRef.setInput('label', 'Angular Ready');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Angular Ready');
  });
});
