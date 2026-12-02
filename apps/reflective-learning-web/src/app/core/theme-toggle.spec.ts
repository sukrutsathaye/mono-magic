import { TestBed } from '@angular/core/testing';
import { ThemeToggle } from './theme-toggle';
import { THEME_CLASSES, THEME_STORAGE_KEY, ThemeService } from './theme.service';

describe('ThemeToggle', () => {
  beforeEach(() => {
    localStorage.setItem(THEME_STORAGE_KEY, 'light');
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove(THEME_CLASSES.light, THEME_CLASSES.dark);
  });

  it('offers the opposite theme and switches to it on click', async () => {
    const fixture = TestBed.createComponent(ThemeToggle);
    await fixture.whenStable();
    const button = () => fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button().getAttribute('aria-label')).toBe('Switch to dark theme');

    button().click();
    await fixture.whenStable();
    expect(TestBed.inject(ThemeService).theme()).toBe('dark');
    expect(button().getAttribute('aria-label')).toBe('Switch to light theme');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
  });
});
