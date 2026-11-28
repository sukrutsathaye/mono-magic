import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MagicNavbarComponent } from './navbar.component';

describe('MagicNavbarComponent', () => {
  it("renders signal label input", () => {
    TestBed.configureTestingModule({ imports: [MagicNavbarComponent] });
    const fixture = TestBed.createComponent(MagicNavbarComponent);
    fixture.componentRef.setInput('label', 'Angular Ready');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Angular Ready');
  });
});
