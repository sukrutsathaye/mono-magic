import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MagicChapterReaderComponent } from './chapter-reader.component';

describe('MagicChapterReaderComponent', () => {
  it("renders signal label input", () => {
    TestBed.configureTestingModule({ imports: [MagicChapterReaderComponent] });
    const fixture = TestBed.createComponent(MagicChapterReaderComponent);
    fixture.componentRef.setInput('label', 'Angular Ready');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Angular Ready');
  });
});
