/**
 * Dynamic Expo config: extends `app.json` and, for the GitHub Pages build,
 * serves the web export under `EXPO_PAGES_BASE_URL` (see scripts/build-pages.mjs).
 *
 * @param {{ config: import('expo/config').ExpoConfig }} context - Static config from app.json.
 * @returns {import('expo/config').ExpoConfig} The resolved config.
 */
module.exports = ({ config }) => {
  const baseUrl = process.env.EXPO_PAGES_BASE_URL;
  return baseUrl ? { ...config, experiments: { ...config.experiments, baseUrl } } : config;
};
