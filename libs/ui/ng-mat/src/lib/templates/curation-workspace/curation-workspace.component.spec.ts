import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MagicCurationWorkspaceComponent } from './curation-workspace.component';

describe('MagicCurationWorkspaceComponent', () => {
  it("renders signal label input", () => {
    TestBed.configureTestingModule({ imports: [MagicCurationWorkspaceComponent] });
    const fixture = TestBed.createComponent(MagicCurationWorkspaceComponent);
    fixture.componentRef.setInput('label', 'Angular Ready');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Angular Ready');
  });
});
