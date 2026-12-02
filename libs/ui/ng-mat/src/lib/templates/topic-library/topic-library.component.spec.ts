import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MagicTopicLibraryComponent } from './topic-library.component';

describe('MagicTopicLibraryComponent', () => {
  it("renders signal label input", () => {
    TestBed.configureTestingModule({ imports: [MagicTopicLibraryComponent] });
    const fixture = TestBed.createComponent(MagicTopicLibraryComponent);
    fixture.componentRef.setInput('label', 'Angular Ready');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Angular Ready');
  });
});
