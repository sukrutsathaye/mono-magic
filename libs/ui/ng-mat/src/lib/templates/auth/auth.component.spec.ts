import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import type { MagicAuthFormMode, MagicAuthFormValues } from '@mono-magic/atomic-design-interfaces';
import { MagicAuthTemplateComponent } from './auth.component';

type Internals = {
  handleModeChange(mode: MagicAuthFormMode): void;
  handleRoleChange(value: unknown): void;
  handleSubmit(event: { values: MagicAuthFormValues; mode: MagicAuthFormMode }): void;
};

function setup(inputs: Record<string, unknown> = {}) {
  TestBed.configureTestingModule({ imports: [MagicAuthTemplateComponent] });
  const fixture = TestBed.createComponent(MagicAuthTemplateComponent);
  fixture.componentRef.setInput('brandTitle', 'Reflective Learning');
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  const component = fixture.componentInstance;
  const host = fixture.nativeElement as HTMLElement;
  const spies = {
    mode: vi.fn(),
    role: vi.fn(),
    submit: vi.fn(),
    oauth: vi.fn(),
    forgot: vi.fn(),
  };
  component.modeChange.subscribe(spies.mode);
  component.roleChange.subscribe(spies.role);
  component.submitted.subscribe(spies.submit);
  component.oauthClick.subscribe(spies.oauth);
  component.forgotPasswordClick.subscribe(spies.forgot);
  return { fixture, component, host, spies, internals: component as unknown as Internals };
}

describe('MagicAuthTemplateComponent (ng-mat)', () => {
  it('renders the brand panel and the sign-in form without a role picker', () => {
    const { host, component } = setup({
      testId: 'auth-page',
      tagline: 'Read, then reflect.',
      highlights: ['Chapter quizzes', 'Teacher curation'],
    });
    expect(host.querySelector('[data-testid="auth-page"]')).not.toBeNull();
    expect(host.querySelector('h1')?.textContent).toContain('Reflective Learning');
    expect(host.textContent).toContain('Read, then reflect.');
    expect(host.querySelectorAll('.magic-auth-template__highlights li')).toHaveLength(2);
    expect(component.currentMode()).toBe('sign-in');
    expect(component.rolePickerVisible()).toBe(false);
    expect(host.querySelector('[data-testid="auth-template-form"]')).not.toBeNull();
    expect(host.className).toContain('magic-auth-template--mode-sign-in');
  });

  it('switches mode uncontrolled, shows the role picker and submits the role', () => {
    const { fixture, host, component, internals, spies } = setup();
    internals.handleModeChange('sign-up');
    fixture.detectChanges();
    expect(spies.mode).toHaveBeenCalledWith('sign-up');
    expect(component.rolePickerVisible()).toBe(true);
    expect(host.textContent).toContain('I am a');
    expect(host.textContent).toContain('Read topics and take chapter quizzes.');

    internals.handleRoleChange('teacher');
    internals.handleRoleChange('admin');
    fixture.detectChanges();
    expect(spies.role.mock.calls).toEqual([['teacher']]);
    expect(component.roleDescription()).toContain('Curate keywords');

    const values = { email: 'ada@example.com', password: 'secret123' };
    internals.handleSubmit({ values, mode: 'sign-up' });
    expect(spies.submit).toHaveBeenLastCalledWith({ values, mode: 'sign-up', role: 'teacher' });

    internals.handleSubmit({ values, mode: 'sign-in' });
    expect(spies.submit).toHaveBeenLastCalledWith({ values, mode: 'sign-in' });
  });

  it('respects controlled mode and role, and hides the picker when disabled by input', () => {
    const { fixture, component, internals, spies } = setup({ mode: 'sign-up', role: 'student' });
    internals.handleModeChange('sign-in');
    internals.handleRoleChange('teacher');
    fixture.detectChanges();
    expect(component.currentMode()).toBe('sign-up');
    expect(component.currentRole()).toBe('student');
    expect(spies.mode).toHaveBeenCalledWith('sign-in');
    expect(spies.role).toHaveBeenCalledWith('teacher');

    fixture.componentRef.setInput('showRolePicker', false);
    fixture.detectChanges();
    internals.handleSubmit({ values: { email: 'a@b.c' }, mode: 'sign-up' });
    expect(spies.submit).toHaveBeenLastCalledWith({ values: { email: 'a@b.c' }, mode: 'sign-up' });

    fixture.componentRef.setInput('showRolePicker', true);
    fixture.componentRef.setInput('roles', []);
    fixture.detectChanges();
    expect(component.rolePickerVisible()).toBe(false);
    expect(component.roleDescription()).toBe('');
  });

  it('locks the role while the form is loading and forwards form props', () => {
    const { fixture, host, internals, spies } = setup({
      defaultMode: 'sign-up',
      defaultRole: 'teacher',
      form: {
        title: 'Create your account',
        loading: true,
        color: 'secondary',
        availableModes: ['sign-in', 'sign-up'],
        oauthProviders: [{ id: 'google', label: 'Google' }],
      },
    });
    internals.handleRoleChange('student');
    expect(spies.role).not.toHaveBeenCalled();
    expect(host.textContent).toContain('Create your account');
    expect(host.className).toContain('magic-auth-template--loading');

    fixture.componentRef.setInput('form', { disabled: true });
    fixture.detectChanges();
    internals.handleRoleChange('student');
    expect(spies.role).not.toHaveBeenCalled();
  });

  it('re-emits OAuth and forgot-password events from the form', () => {
    const { fixture, spies } = setup();
    const form = fixture.debugElement.query((el) => el.name === 'magic-auth-form');
    form.triggerEventHandler('oauthClick', { id: 'github', label: 'GitHub' });
    form.triggerEventHandler('forgotPasswordClick', undefined);
    expect(spies.oauth).toHaveBeenCalledWith({ id: 'github', label: 'GitHub' });
    expect(spies.forgot).toHaveBeenCalledTimes(1);
  });
});
