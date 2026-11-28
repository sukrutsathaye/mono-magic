import {
  addDependenciesToPackageJson,
  formatFiles,
  generateFiles,
  joinPathFragments,
  names,
  offsetFromRoot,
  runTasksInSerial,
  updateJson,
  type GeneratorCallback,
  type Tree,
} from '@nx/devkit';
import { expoApplicationGenerator } from '@nx/expo';
import * as path from 'path';
import { buildCanonicalTags, normalizeProjectSlug } from '../../lib/tags';
import type { ExpoAppGeneratorSchema } from './schema';

const EXPO_ROUTER_SDK56_VERSION = '~56.2.22';
const EXPO_LINKING_SDK56_VERSION = '~56.0.19';
const EXPO_CONSTANTS_SDK56_VERSION = '~56.0.27';

interface NormalizedExpoAppOptions {
  readonly projectName: string;
  readonly projectRoot: string;
  readonly displayName: string;
  readonly className: string;
  readonly scheme: string;
  readonly withTabs: boolean;
  readonly tags: ReadonlyArray<string>;
  readonly skipPackageJson: boolean;
  readonly skipFormat: boolean;
}

/**
 * Normalizes raw CLI options for the `expo-app` generator.
 */
function normalizeExpoAppOptions(
  options: ExpoAppGeneratorSchema
): NormalizedExpoAppOptions {
  const rawDir = options.directory.trim().replace(/^\/+|\/+$/g, '');
  const baseSlug = normalizeProjectSlug(
    options.name ?? path.posix.basename(rawDir)
  );
  const projectRoot = rawDir.startsWith('apps/')
    ? rawDir
    : joinPathFragments('apps', rawDir || baseSlug);
  const nameTokens = names(baseSlug);
  const displayName = options.displayName?.trim() || nameTokens.className;
  const scheme = (options.scheme?.trim() || baseSlug)
    .toLowerCase()
    .replace(/[^a-z0-9.-]/g, '');

  const tags = buildCanonicalTags({
    scope: 'app',
    lang: 'ts',
    extraTags: [
      'framework:expo',
      'ds:paper',
      ...(options.tags ? options.tags.split(',') : []),
    ],
  });

  return {
    projectName: baseSlug,
    projectRoot,
    displayName,
    className: nameTokens.className,
    scheme,
    withTabs: options.withTabs ?? true,
    tags,
    skipPackageJson: options.skipPackageJson ?? false,
    skipFormat: options.skipFormat ?? false,
  };
}

/**
 * Scaffolds an Expo SDK 56 application via `@nx/expo:application` and upgrades
 * its entrypoint, `app.json`, and `src/app/` hierarchy to **`expo-router`
 * file-based navigation**, `PaperProvider` Material 3 theming, and Vitest V8 coverage.
 *
 * @param tree - Virtual Nx file tree.
 * @param schema - User-supplied Expo application generator options.
 * @returns Serial callback installing required packages when `skipPackageJson` is false.
 */
export async function expoAppGenerator(
  tree: Tree,
  schema: ExpoAppGeneratorSchema
): Promise<GeneratorCallback> {
  const options = normalizeExpoAppOptions(schema);
  const tasks: GeneratorCallback[] = [];

  const baseTask = await expoApplicationGenerator(tree, {
    directory: options.projectRoot,
    name: options.projectName,
    displayName: options.displayName,
    linter: 'eslint',
    unitTestRunner: 'none',
    e2eTestRunner: 'none',
    tags: options.tags.join(','),
    skipPackageJson: options.skipPackageJson,
    skipFormat: true,
  });
  tasks.push(baseTask);

  // Remove legacy OOTB App.tsx + index.js navigation boilerplate
  for (const legacyRelPath of [
    'index.js',
    'src/app/App.tsx',
    'src/app/App.spec.tsx',
  ]) {
    const fullLegacyPath = joinPathFragments(options.projectRoot, legacyRelPath);
    if (tree.exists(fullLegacyPath)) {
      tree.delete(fullLegacyPath);
    }
  }

  // Upgrade package.json to expo-router/entry + @mono-magic/rn-paper workspace dependency
  const appPkgPath = joinPathFragments(options.projectRoot, 'package.json');
  if (tree.exists(appPkgPath)) {
    updateJson(tree, appPkgPath, (pkg) => {
      pkg.main = 'expo-router/entry';
      pkg.dependencies = {
        ...(pkg.dependencies ?? {}),
        '@mono-magic/rn-paper': 'workspace:*',
      };
      pkg.nx = {
        ...(pkg.nx ?? {}),
        name: options.projectName,
        tags: [...options.tags],
      };
      return pkg;
    });
  }

  // Upgrade project.json tags if @nx/expo wrote project.json
  const projectJsonPath = joinPathFragments(options.projectRoot, 'project.json');
  if (tree.exists(projectJsonPath)) {
    updateJson(tree, projectJsonPath, (proj) => {
      proj.tags = [...options.tags];
      return proj;
    });
  }

  // Configure app.json with expo-router plugin, static web output, and typedRoutes
  const appJsonPath = joinPathFragments(options.projectRoot, 'app.json');
  if (tree.exists(appJsonPath)) {
    updateJson(tree, appJsonPath, (appJson) => {
      const expoCfg = appJson.expo ?? {};
      const existingPlugins: unknown[] = Array.isArray(expoCfg.plugins)
        ? expoCfg.plugins
        : [];
      const hasExpoRouter = existingPlugins.some(
        (entry) =>
          entry === 'expo-router' ||
          (Array.isArray(entry) && entry[0] === 'expo-router')
      );

      appJson.expo = {
        ...expoCfg,
        scheme: options.scheme,
        web: {
          ...(expoCfg.web ?? {}),
          bundler: 'metro',
          output: 'static',
        },
        plugins: hasExpoRouter
          ? existingPlugins
          : ['expo-router', ...existingPlugins],
        experiments: {
          ...(expoCfg.experiments ?? {}),
          typedRoutes: true,
        },
      };
      return appJson;
    });
  }

  const templateVars = {
    ...options,
    offsetFromRoot: offsetFromRoot(options.projectRoot),
    tmpl: '',
  };

  generateFiles(
    tree,
    path.join(__dirname, 'files/common'),
    options.projectRoot,
    templateVars
  );
  generateFiles(
    tree,
    path.join(__dirname, options.withTabs ? 'files/tabs' : 'files/stack'),
    options.projectRoot,
    templateVars
  );

  if (!options.skipPackageJson) {
    tasks.push(
      addDependenciesToPackageJson(
        tree,
        {
          'expo-router': EXPO_ROUTER_SDK56_VERSION,
          'expo-linking': EXPO_LINKING_SDK56_VERSION,
          'expo-constants': EXPO_CONSTANTS_SDK56_VERSION,
        },
        {}
      )
    );
  }

  if (!options.skipFormat) {
    await formatFiles(tree);
  }

  return runTasksInSerial(...tasks);
}

export default expoAppGenerator;
