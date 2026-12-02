import type { BaseOrganismProps } from '../common/atomic.interface.js';

export type { BaseOrganismProps };

/**
 * Extension point for Organism-level UI contracts (e.g., Card, Navbar, Modal, DataTable).
 */
export interface CardOrganismProps extends BaseOrganismProps {
  title: string;
  subtitle?: string;
  elevated?: boolean;
}
export * from './navbar.interface.js';
export * from './data-table.interface.js';
export * from './showcase-catalog.interface.js';
export * from './sidebar.interface.js';
export * from './auth-form.interface.js';
export * from './notification-feed.interface.js';
export * from './topic-catalog-grid.interface.js';
export * from './chapter-reader.interface.js';
export * from './mcq-quiz-runner.interface.js';
export * from './subjective-quiz-runner.interface.js';
export * from './keyword-curation-deck.interface.js';
export * from './question-curation-panel.interface.js';
export * from './topic-ingestion-panel.interface.js';
export * from './quiz-result-summary.interface.js';
