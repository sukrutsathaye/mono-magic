/** Runtime endpoints and routing mode of the app. */
export interface AppEnvironment {
  /** Base URL of the Reflective Learning API. */
  readonly apiBaseUrl: string;
  /** Supabase project URL. */
  readonly supabaseUrl: string;
  /** Supabase publishable (browser-safe) key. */
  readonly supabasePublishableKey: string;
  /** Use `#/` URLs, for static hosts such as GitHub Pages that can't rewrite deep links. */
  readonly hashRouting: boolean;
}
