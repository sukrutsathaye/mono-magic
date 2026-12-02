import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MagicSidebarComponent } from './sidebar.component';

describe('MagicSidebarComponent', () => {
  it("renders signal label input", () => {
    TestBed.configureTestingModule({ imports: [MagicSidebarComponent] });
    const fixture = TestBed.createComponent(MagicSidebarComponent);
    fixture.componentRef.setInput('label', 'Angular Ready');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Angular Ready');
  });
});
