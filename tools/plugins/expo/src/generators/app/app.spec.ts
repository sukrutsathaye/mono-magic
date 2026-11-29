import { readJson, updateJson, type Tree } from '@nx/devkit';
import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { expoAppGenerator } from './app';

vi.mock('@nx/devkit', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@nx/devkit')>();
  return {
    ...actual,
    createProjectGraphAsync: vi.fn().mockResolvedValue({
      nodes: {},
      dependencies: {},
    }),
  };
});

describe('expoAppGenerator', () => {
  let tree: Tree;

  beforeEach(() => {
    tree = createTreeWithEmptyWorkspace();
    tree.write('.gitignore', 'node_modules\n');
    updateJson(tree, 'package.json', (pkg) => ({
      ...pkg,
      dependencies: {
        ...(pkg.dependencies ?? {}),
        expo: '~56.0.0',
      },
    }));
  });

  it('scaffolds an Expo SDK 56 app with expo-router (tabs) navigation and removes legacy App.tsx', async () => {
    await expoAppGenerator(tree, {
      directory: 'sandbox-expo',
      skipFormat: true,
    });

    // Legacy OOTB entrypoint files must not exist
    expect(tree.exists('apps/sandbox-expo/index.js')).toBe(false);
    expect(tree.exists('apps/sandbox-expo/src/app/App.tsx')).toBe(false);
    expect(tree.exists('apps/sandbox-expo/src/app/App.spec.tsx')).toBe(false);

    // File-based expo-router files must exist
    expect(tree.exists('apps/sandbox-expo/src/app/_layout.tsx')).toBe(true);
    expect(tree.exists('apps/sandbox-expo/src/app/+not-found.tsx')).toBe(true);
    expect(tree.exists('apps/sandbox-expo/src/app/(tabs)/_layout.tsx')).toBe(
      true
    );
    expect(tree.exists('apps/sandbox-expo/src/app/(tabs)/index.tsx')).toBe(true);
    expect(tree.exists('apps/sandbox-expo/src/app/(tabs)/explore.tsx')).toBe(
      true
    );
    expect(tree.exists('apps/sandbox-expo/vitest.config.mts')).toBe(true);
    expect(tree.exists('apps/sandbox-expo/README.md')).toBe(true);
    expect(tree.exists('apps/sandbox-expo/src/env.d.ts')).toBe(true);
    expect(tree.exists('apps/sandbox-expo/.gitignore')).toBe(true);

    // metro.config.js must rewrite NodeNext .js/.mjs/.cjs relative TS specifiers
    const metroConfig = tree.read('apps/sandbox-expo/metro.config.js', 'utf-8');
    expect(metroConfig).toContain('rewriteNodeNextRelativeSpecifier');
    expect(metroConfig).toContain("exportsConditionNames: ['mono-magic', 'import']");
    expect(metroConfig).toContain("cacheVersion: 'sandbox-expo'");

    // .gitignore and tsconfig files must align with Expo typedRoutes + @nx/js:typescript-sync
    const appGitignore = tree.read('apps/sandbox-expo/.gitignore', 'utf-8');
    expect(appGitignore).toContain('expo-env.d.ts');

    const tsConfig = readJson(tree, 'apps/sandbox-expo/tsconfig.json');
    expect(tsConfig.compilerOptions.moduleResolution).toBe('bundler');
    expect(tsConfig.include).toEqual([
      'src/env.d.ts',
      '.expo/types/**/*.ts',
      'expo-env.d.ts',
    ]);
    expect(tsConfig.references).toEqual([
      { path: '../../libs/ui/rn-paper' },
      { path: './tsconfig.app.json' },
    ]);

    const tsConfigApp = readJson(tree, 'apps/sandbox-expo/tsconfig.app.json');
    expect(tsConfigApp.references).toContainEqual({
      path: '../../libs/ui/rn-paper/tsconfig.lib.json',
    });

    // package.json must use expo-router/entry and link @mono-magic/rn-paper + runtime deps
    const appPkg = readJson(tree, 'apps/sandbox-expo/package.json');
    expect(appPkg.main).toBe('expo-router/entry');
    expect(appPkg.dependencies['@mono-magic/rn-paper']).toBe('workspace:*');
    expect(appPkg.dependencies['expo-router']).toBe('*');
    expect(appPkg.dependencies['react']).toBe('19.2.3');
    expect(appPkg.dependencies['react-dom']).toBe('19.2.3');
    expect(appPkg.dependencies['react-native']).toBe('0.85.3');
    expect(appPkg.dependencies['react-native-paper']).toBe('^5.15.4');
    expect(appPkg.dependencies['react-native-safe-area-context']).toBe('~5.7.0');
    expect(appPkg.dependencies['react-native-svg']).toBe('15.15.4');
    expect(appPkg.dependencies['jest-expo']).toBe('~56.0.6');
    expect(appPkg.dependencies['@expo/metro-runtime']).toBe('*');
    expect(appPkg.nx.tags).toEqual([
      'scope:app',
      'type:app',
      'lang:ts',
      'framework:expo',
      'ds:paper',
    ]);

    // app.json must declare expo-router plugin, static web output, and typedRoutes
    const appJson = readJson(tree, 'apps/sandbox-expo/app.json');
    expect(appJson.expo.scheme).toBe('sandbox-expo');
    expect(appJson.expo.plugins).toContain('expo-router');
    expect(appJson.expo.web.output).toBe('static');
    expect(appJson.expo.experiments.typedRoutes).toBe(true);

    // Root package.json must receive SDK 56 expo-router dependencies
    const rootPkg = readJson(tree, 'package.json');
    expect(rootPkg.dependencies['expo-router']).toBe('~56.2.22');
    expect(rootPkg.dependencies['expo-linking']).toBe('~56.0.19');
    expect(rootPkg.dependencies['expo-constants']).toBe('~56.0.27');
  });

  it('supports single-stack mode (withTabs: false), explicit apps/ path, custom scheme, tags, and skipPackageJson', async () => {
    await expoAppGenerator(tree, {
      directory: 'apps/mobile-coach',
      name: 'mobile-coach',
      displayName: 'Mobile Coach',
      scheme: 'monomagic_coach!',
      withTabs: false,
      tags: 'domain:coaching',
      skipPackageJson: true,
    });

    expect(tree.exists('apps/mobile-coach/src/app/index.tsx')).toBe(true);
    expect(tree.exists('apps/mobile-coach/src/app/(tabs)/_layout.tsx')).toBe(
      false
    );

    const appJson = readJson(tree, 'apps/mobile-coach/app.json');
    expect(appJson.expo.name).toBe('Mobile Coach');
    expect(appJson.expo.scheme).toBe('monomagiccoach');

    const appPkg = readJson(tree, 'apps/mobile-coach/package.json');
    expect(appPkg.nx.tags).toContain('domain:coaching');

    const rootPkg = readJson(tree, 'package.json');
    expect(rootPkg.dependencies['expo-router']).toBeUndefined();
  });

  it('derives the app directory from the name when directory is blank', async () => {
    await expoAppGenerator(tree, {
      directory: '/',
      name: 'from-name',
      skipFormat: true,
    });
    expect(tree.exists('apps/from-name/app.json')).toBe(true);
  });
});
