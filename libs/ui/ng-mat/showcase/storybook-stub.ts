// The showcase reuses story fixtures without loading Storybook or running play tests.
export const moduleMetadata = (metadata: {imports?: unknown[]}) => ({showcaseModuleMetadata: metadata});
export const argsToTemplate = (args: Record<string,unknown>): string => Object.entries(args).filter(([,v]) => v !== undefined).map(([k,v]) => typeof v === 'function' ? `(${k})="${k}($event)"` : `[${k}]="${k}"`).join(' ');
const noop = () => undefined;
export const fn = () => noop;
export const expect = noop;
export const within = noop;
export const userEvent = {};
export const fireEvent = {};
