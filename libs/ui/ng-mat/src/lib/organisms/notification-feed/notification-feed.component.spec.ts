import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MagicNotificationFeedComponent } from './notification-feed.component';

describe('MagicNotificationFeedComponent', () => {
  it("renders signal label input", () => {
    TestBed.configureTestingModule({ imports: [MagicNotificationFeedComponent] });
    const fixture = TestBed.createComponent(MagicNotificationFeedComponent);
    fixture.componentRef.setInput('label', 'Angular Ready');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Angular Ready');
  });
});
