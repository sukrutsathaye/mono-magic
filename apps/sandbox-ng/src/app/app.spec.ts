import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { App } from './app';
import { appRoutes } from './app.routes';
import { AtomsPlaygroundComponent } from './pages/atoms-playground.component';
import { MoleculesPlaygroundComponent } from './pages/molecules-playground.component';
import { ThemeSettingsComponent } from './pages/theme-settings.component';

describe('sandbox-ng', () => {
  it('renders App shell with route links and toggles dark mode', async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(appRoutes)],
    }).compileComponents();

    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent).toContain(
      'Mono Magic Angular Sandbox'
    );
    expect(fixture.componentInstance.darkMode()).toBe(false);

    fixture.componentInstance.toggleDarkMode();
    fixture.detectChanges();
    expect(fixture.componentInstance.darkMode()).toBe(true);
    expect(document.documentElement.classList.contains('dark-theme')).toBe(
      true
    );

    fixture.componentInstance.toggleDarkMode();
    fixture.detectChanges();
    expect(fixture.componentInstance.darkMode()).toBe(false);
    expect(document.documentElement.classList.contains('dark-theme')).toBe(
      false
    );
    expect(document.documentElement.classList.contains('light-theme')).toBe(
      true
    );
  });

  it('renders AtomsPlaygroundComponent and increments/resets tap counter', async () => {
    await TestBed.configureTestingModule({
      imports: [AtomsPlaygroundComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(AtomsPlaygroundComponent);
    fixture.detectChanges();
    const cmp = fixture.componentInstance;

    expect(cmp.tapCount()).toBe(0);
    expect(cmp.progressValue()).toBe(25);

    cmp.increment();
    fixture.detectChanges();
    expect(cmp.tapCount()).toBe(1);
    expect(cmp.progressValue()).toBe(40);

    cmp.reset();
    fixture.detectChanges();
    expect(cmp.tapCount()).toBe(0);
  });

  it('renders MoleculesPlaygroundComponent and dismisses alert', async () => {
    await TestBed.configureTestingModule({
      imports: [MoleculesPlaygroundComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(MoleculesPlaygroundComponent);
    fixture.detectChanges();
    const cmp = fixture.componentInstance;

    expect(cmp.alertVisible()).toBe(true);
    cmp.query.set('avatar');
    cmp.dismissAlert();
    fixture.detectChanges();
    expect(cmp.alertVisible()).toBe(false);
    expect(cmp.query()).toBe('avatar');
  });

  it('renders ThemeSettingsComponent and switches Light/Dark color schemes', async () => {
    await TestBed.configureTestingModule({
      imports: [ThemeSettingsComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(ThemeSettingsComponent);
    fixture.detectChanges();
    const cmp = fixture.componentInstance;

    expect(cmp.mode()).toBe('light');
    cmp.setMode('dark');
    fixture.detectChanges();
    expect(cmp.mode()).toBe('dark');
    expect(document.documentElement.classList.contains('dark-theme')).toBe(
      true
    );

    cmp.setMode('light');
    fixture.detectChanges();
    expect(cmp.mode()).toBe('light');
  });

  it('loads all four Material Icons families in index.html for all Magic themes', () => {
    const html = readFileSync(resolve(__dirname, '../index.html'), 'utf8');
    expect(html).toContain('Material+Icons');
    expect(html).toContain('Material+Icons+Outlined');
    expect(html).toContain('Material+Icons+Round');
    expect(html).toContain('Material+Icons+Sharp');
  });
});
