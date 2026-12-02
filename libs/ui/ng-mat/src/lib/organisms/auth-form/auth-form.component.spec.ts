import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MagicAuthFormComponent } from './auth-form.component';

describe('MagicAuthFormComponent', () => {
  it("renders signal label input", () => {
    TestBed.configureTestingModule({ imports: [MagicAuthFormComponent] });
    const fixture = TestBed.createComponent(MagicAuthFormComponent);
    fixture.componentRef.setInput('label', 'Angular Ready');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Angular Ready');
  });
});
