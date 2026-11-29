import {
  addProjectConfiguration,
  formatFiles,
  joinPathFragments,
  names,
  updateJson,
  type Tree,
} from '@nx/devkit';
import { buildCanonicalTags, normalizeProjectSlug } from '@mm/devkit';
import type { FlAppGeneratorSchema } from './schema';

/**
 * Scaffolds a Flutter `>=3.50` Material 3 application under `apps/<slug>` wired to
 * `libs/ui/fl-mat` (`fl_mat`), `flutter analyze`, `flutter test --coverage`, and web builds.
 *
 * @param tree - Virtual Nx file tree.
 * @param schema - User-supplied Flutter application generator options.
 */
export async function flAppGenerator(
  tree: Tree,
  schema: FlAppGeneratorSchema
): Promise<void> {
  const projectName = normalizeProjectSlug(schema.name, 'dart');
  const dartPkgName = projectName.replace(/-/g, '_');
  const className = names(projectName).className;
  const projectRoot = joinPathFragments('apps', projectName);

  const tags = buildCanonicalTags({
    scope: 'app',
    lang: 'dart',
    extraTags: [
      'framework:flutter',
      'ds:material',
      ...(schema.tags ? schema.tags.split(',') : []),
    ],
  });

  // Exclude Flutter Dart directories from pnpm workspace scanning when pnpm-workspace.yaml exists
  if (tree.exists('pnpm-workspace.yaml')) {
    const yaml = (tree.read('pnpm-workspace.yaml', 'utf8') as string);
    const exclusion = `  - "!${projectRoot}"`;
    if (!yaml.includes(`!${projectRoot}`)) {
      tree.write(
        'pnpm-workspace.yaml',
        yaml.replace(
          '  - "!libs/ui/fl-mat"',
          `  - "!libs/ui/fl-mat"\n${exclusion}`
        )
      );
    }
  }

  addProjectConfiguration(tree, projectName, {
    root: projectRoot,
    projectType: 'application',
    sourceRoot: joinPathFragments(projectRoot, 'lib'),
    tags: [...tags],
    targets: {
      lint: {
        executor: 'nx:run-commands',
        cache: true,
        options: {
          cwd: projectRoot,
          command: 'flutter analyze',
        },
      },
      test: {
        executor: 'nx:run-commands',
        cache: true,
        outputs: ['{projectRoot}/coverage'],
        options: {
          cwd: projectRoot,
          command: 'flutter test --coverage',
        },
      },
      serve: {
        executor: 'nx:run-commands',
        options: {
          cwd: projectRoot,
          command: 'flutter run -d chrome',
        },
      },
      build: {
        executor: 'nx:run-commands',
        cache: true,
        outputs: ['{projectRoot}/build/web'],
        options: {
          cwd: projectRoot,
          command: 'flutter build web --release',
        },
      },
    },
  });

  // Ensure implicitDependencies includes fl-mat so Nx tracks Flutter UI changes
  updateJson(tree, joinPathFragments(projectRoot, 'project.json'), (proj) => ({
    ...proj,
    implicitDependencies: ['fl-mat'],
  }));

  tree.write(
    joinPathFragments(projectRoot, 'pubspec.yaml'),
    [
      `name: ${dartPkgName}`,
      `description: Flutter Material 3 application (${projectName}) for mono-magic.`,
      'publish_to: "none"',
      'version: 0.1.0+1',
      '',
      'environment:',
      '  sdk: ">=3.6.0 <4.0.0"',
      '',
      'dependencies:',
      '  flutter:',
      '    sdk: flutter',
      '  fl_mat:',
      '    path: ../../libs/ui/fl-mat',
      '',
      'dev_dependencies:',
      '  flutter_test:',
      '    sdk: flutter',
      '  flutter_lints: ^5.0.0',
      '',
      'flutter:',
      '  uses-material-design: true',
      '',
    ].join('\n')
  );

  tree.write(
    joinPathFragments(projectRoot, 'analysis_options.yaml'),
    'include: package:flutter_lints/flutter.yaml\n'
  );

  tree.write(
    joinPathFragments(projectRoot, 'lib/main.dart'),
    [
      '/// Entrypoint for the Flutter Material 3 application.',
      'library;',
      '',
      "import 'package:flutter/material.dart';",
      '',
      'void main() {',
      `  runApp(const ${className}App());`,
      '}',
      '',
      `/// Root Material 3 application widget for \`${projectName}\`.`,
      `class ${className}App extends StatelessWidget {`,
      `  /// Creates a [${className}App].`,
      `  const ${className}App({super.key});`,
      '',
      '  @override',
      '  Widget build(BuildContext context) {',
      '    return MaterialApp(',
      `      title: '${className}',`,
      '      theme: ThemeData(useMaterial3: true),',
      '      darkTheme: ThemeData.dark(useMaterial3: true),',
      '      home: const Scaffold(',
      `        body: Center(child: Text('${className}')),`,
      '      ),',
      '    );',
      '  }',
      '}',
      '',
    ].join('\n')
  );

  tree.write(
    joinPathFragments(projectRoot, 'test/widget_test.dart'),
    [
      "import 'package:flutter_test/flutter_test.dart';",
      `import 'package:${dartPkgName}/main.dart';`,
      '',
      'void main() {',
      '  testWidgets("renders root app title", (tester) async {',
      `    await tester.pumpWidget(const ${className}App());`,
      `    expect(find.text('${className}'), findsOneWidget);`,
      '  });',
      '}',
      '',
    ].join('\n')
  );

  tree.write(
    joinPathFragments(projectRoot, 'README.md'),
    `# \`${projectName}\`\n\nFlutter Material 3 application consuming \`fl_mat\`.\n`
  );

  if (!schema.skipFormat) {
    await formatFiles(tree);
  }
}

export default flAppGenerator;

export { flAppGenerator as appGenerator };
