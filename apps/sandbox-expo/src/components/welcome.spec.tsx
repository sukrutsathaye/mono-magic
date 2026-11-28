import { describe, expect, it } from 'vitest';
import { SandboxExpoWelcome } from './welcome';

describe('SandboxExpoWelcome', () => {
  it('renders a React element with default and custom titles', () => {
    const defaultElement = SandboxExpoWelcome({});
    expect(defaultElement).toBeTruthy();

    const customElement = SandboxExpoWelcome({ title: 'Custom Sandbox' });
    expect(customElement).toBeTruthy();
  });
});
