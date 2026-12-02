import type { Route } from '@angular/router';
import { authGuard, curatorGuard, guestGuard } from './core/guards';

export const appRoutes: Route[] = [
  { path: '', pathMatch: 'full', redirectTo: 'library' },
  {
    path: 'login',
    title: 'Sign in · Reflective Learning',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'library',
    title: 'Library · Reflective Learning',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/library.page').then((m) => m.LibraryPage),
  },
  {
    path: 'topics/new',
    title: 'Add a topic · Reflective Learning',
    canActivate: [curatorGuard],
    loadComponent: () => import('./pages/ingest.page').then((m) => m.IngestPage),
  },
  {
    path: 'topics/:topicId/read',
    title: 'Read · Reflective Learning',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/reader.page').then((m) => m.ReaderPage),
  },
  {
    path: 'topics/:topicId/quiz',
    title: 'Quiz · Reflective Learning',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/assessment.page').then((m) => m.AssessmentPage),
  },
  {
    path: 'topics/:topicId/curate',
    title: 'Curate · Reflective Learning',
    canActivate: [curatorGuard],
    loadComponent: () => import('./pages/curation.page').then((m) => m.CurationPage),
  },
  { path: '**', redirectTo: 'library' },
];
