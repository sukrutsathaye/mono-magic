import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MagicAuthComponent } from './auth.component';

describe('MagicAuthComponent', () => {
  it("renders signal label input", () => {
    TestBed.configureTestingModule({ imports: [MagicAuthComponent] });
    const fixture = TestBed.createComponent(MagicAuthComponent);
    fixture.componentRef.setInput('label', 'Angular Ready');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Angular Ready');
  });
});
