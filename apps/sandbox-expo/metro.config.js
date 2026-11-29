const fs = require('node:fs');
const path = require('node:path');
const { withNxMetro } = require('@nx/expo');
// Expo SDK 55+ ships Metro via `@expo/metro`. `getDefaultConfig` and
// `mergeConfig` must come from the Expo-provided Metro instance.
const { getDefaultConfig } = require('expo/metro-config');
const { mergeConfig } = require('@expo/metro/metro-config');

const defaultConfig = getDefaultConfig(__dirname);
const { assetExts, sourceExts } = defaultConfig.resolver;

/**
 * Rewrites TypeScript `moduleResolution: "nodenext"` relative specifiers
 * (`.js`, `.jsx`, `.mjs`, `.cjs`) originating from `.ts`/`.tsx`/`.mts`/`.cts`
 * source files when no literal `.js` artifact exists on disk, allowing Metro's
 * platform-aware resolver (`.web.tsx`, `.android.tsx`, `.ios.tsx`, `.tsx`, `.ts`)
 * to resolve workspace TypeScript modules directly.
 *
 * @param {string | undefined} originModulePath
 * @param {string} moduleName
 * @returns {string}
 */
function rewriteNodeNextRelativeSpecifier(originModulePath, moduleName) {
  if (
    !originModulePath ||
    !/\.([cm]?tsx?)$/i.test(originModulePath) ||
    (!moduleName.startsWith('./') && !moduleName.startsWith('../')) ||
    !/\.([cm]?js|jsx)$/i.test(moduleName)
  ) {
    return moduleName;
  }

  const exactTarget = path.resolve(path.dirname(originModulePath), moduleName);
  if (fs.existsSync(exactTarget)) {
    return moduleName;
  }

  if (moduleName.endsWith('.mjs')) {
    return fs.existsSync(exactTarget.replace(/\.mjs$/i, '.mts'))
      ? moduleName.replace(/\.mjs$/i, '.mts')
      : moduleName.replace(/\.mjs$/i, '');
  }

  if (moduleName.endsWith('.cjs')) {
    return fs.existsSync(exactTarget.replace(/\.cjs$/i, '.cts'))
      ? moduleName.replace(/\.cjs$/i, '.cts')
      : moduleName.replace(/\.cjs$/i, '');
  }

  return moduleName.replace(/\.jsx?$/i, '');
}

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('metro-config').MetroConfig}
 */
const customConfig = {
  cacheVersion: 'sandbox-expo',
  transformer: {
    babelTransformerPath: require.resolve('react-native-svg-transformer'),
  },
  resolver: {
    assetExts: assetExts.filter((ext) => ext !== 'svg'),
    sourceExts: [...new Set([...sourceExts, 'cjs', 'mjs', 'cts', 'mts', 'svg'])],
  },
};

const nxMetroConfig = withNxMetro(mergeConfig(defaultConfig, customConfig), {
  // Change this to true to see debugging info.
  // Useful if you have issues resolving modules
  debug: false,
  // all the file extensions used for imports other than 'ts', 'tsx', 'js', 'jsx', 'json'
  extensions: ['mts', 'cts'],
  // Resolve workspace package.json#exports custom conditions ("mono-magic", "import")
  exportsConditionNames: ['mono-magic', 'import'],
  // Specify folders to watch, in addition to Nx defaults (workspace libraries and node_modules)
  watchFolders: [],
});

const nxResolveRequest = nxMetroConfig.resolver.resolveRequest;
nxMetroConfig.resolver.resolveRequest = (context, moduleName, platform) => {
  const rewrittenModuleName = rewriteNodeNextRelativeSpecifier(
    context.originModulePath,
    moduleName
  );
  return nxResolveRequest(context, rewrittenModuleName, platform);
};

module.exports = nxMetroConfig;
