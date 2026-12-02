import type { BaseTemplateProps } from '../common/atomic.interface.js';

export type { BaseTemplateProps };

/**
 * Extension point for Template-level layout contracts (e.g., PageLayout, DashboardLayout, AuthLayout).
 */
export interface PageLayoutTemplateProps extends BaseTemplateProps {
  title?: string;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
}
export * from './auth.interface.js';
export * from './topic-library.interface.js';
export * from './study-reader.interface.js';
export * from './assessment.interface.js';
export * from './curation-workspace.interface.js';
