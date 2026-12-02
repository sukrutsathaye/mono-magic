/**
 * Runtime endpoints of the Reflective Learning web app.
 *
 * The defaults target the local Supabase CLI stack
 * (`pnpm nx run api-reflective-learning:emulator-up`) and the API served by
 * `pnpm nx serve api-reflective-learning`. The publishable key is the CLI's
 * fixed local demo key, which only works against a local stack; hosted builds
 * replace this file through a build configuration and never commit real keys.
 */
export const environment = {
  apiBaseUrl: 'http://127.0.0.1:8000',
  supabaseUrl: 'http://127.0.0.1:55321',
  supabasePublishableKey: 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH',
} as const;

/** Shape of {@link environment}. */
export type AppEnvironment = typeof environment;
