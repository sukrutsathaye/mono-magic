import {
  formatFiles,
  joinPathFragments,
  names,
  type Tree,
} from '@nx/devkit';
import { normalizeProjectSlug } from '@mm/devkit';
import type { FlComponentGeneratorSchema } from './schema';

/**
 * Scaffolds a Flutter Material 3 Atomic Design widget (`magic_<snake>.dart`),
 * `flutter_test` widget test (`<snake>_test.dart`), and Canonical 7-Category
 * Widgetbook use-case file (`<snake>_use_cases.dart`) inside `libs/ui/fl-mat`.
 *
 * @param tree - Virtual Nx file tree.
 * @param schema - User-supplied Flutter widget generator options.
 */
export async function flComponentGenerator(
  tree: Tree,
  schema: FlComponentGeneratorSchema
): Promise<void> {
  const tier = schema.tier ?? 'atoms';
  const projectRoot = schema.projectRoot ?? 'libs/ui/fl-mat';
  const slug = normalizeProjectSlug(schema.name).replace(/^magic-/, '');
  const snakeName = slug.replace(/-/g, '_');
  const { className } = names(slug);
  const magicName = `Magic${className}`;

  const widgetPath = joinPathFragments(
    projectRoot,
    'lib/src',
    tier,
    snakeName,
    `magic_${snakeName}.dart`
  );
  const useCasesPath = joinPathFragments(
    projectRoot,
    'lib/widgetbook',
    tier,
    `${snakeName}_use_cases.dart`
  );
  const testPath = joinPathFragments(
    projectRoot,
    'test',
    tier,
    `${snakeName}_test.dart`
  );

  tree.write(
    widgetPath,
    [
      `/// Material 3 [${magicName}] Atomic Design widget (${tier}).`,
      'library;',
      '',
      "import 'package:flutter/material.dart';",
      '',
      `/// Renders a Material 3 [${magicName}] widget with Semantics accessibility.`,
      `class ${magicName} extends StatelessWidget {`,
      `  /// Creates a [${magicName}].`,
      `  const ${magicName}({`,
      '    super.key,',
      `    this.label = '${magicName}',`,
      '    this.semanticsLabel,',
      '    this.testId,',
      '    this.disabled = false,',
      '    this.loading = false,',
      '    this.child,',
      '  });',
      '',
      '  /// Primary visible text fallback when [child] is omitted.',
      '  final String label;',
      '',
      '  /// Explicit screen-reader label override.',
      '  final String? semanticsLabel;',
      '',
      '  /// Optional test automation identifier.',
      '  final String? testId;',
      '',
      '  /// Disables interactive activation when true.',
      '  final bool disabled;',
      '',
      '  /// Displays an inline progress indicator when true.',
      '  final bool loading;',
      '',
      '  /// Optional custom child widget.',
      '  final Widget? child;',
      '',
      '  @override',
      '  Widget build(BuildContext context) {',
      '    return Semantics(',
      '      identifier: testId,',
      '      label: semanticsLabel ?? label,',
      '      enabled: !disabled,',
      '      child: Card(',
      '        child: Padding(',
      '          padding: const EdgeInsets.all(12),',
      '          child: loading',
      '              ? const SizedBox(',
      '                  width: 16,',
      '                  height: 16,',
      '                  child: CircularProgressIndicator(strokeWidth: 2),',
      '                )',
      '              : (child ?? Text(label)),',
      '        ),',
      '      ),',
      '    );',
      '  }',
      '}',
      '',
    ].join('\n')
  );

  tree.write(
    useCasesPath,
    [
      `/// Canonical 7-Category Widgetbook use-cases for [${magicName}].`,
      'library;',
      '',
      "import 'package:flutter/material.dart';",
      "import 'package:widgetbook/widgetbook.dart';",
      `import '../../src/${tier}/${snakeName}/magic_${snakeName}.dart';`,
      '',
      `/// Builds the Widgetbook component entry for [${magicName}].`,
      `WidgetbookComponent build${magicName}Component() {`,
      '  return WidgetbookComponent(',
      `    name: '${magicName}',`,
      '    useCases: [',
      '      WidgetbookUseCase(',
      "        name: 'Interactive Playground',",
      '        builder: (context) => Center(',
      `          child: ${magicName}(`,
      "            label: context.knobs.string(label: 'Label', initialValue: '" + magicName + "'),",
      "            disabled: context.knobs.boolean(label: 'Disabled', initialValue: false),",
      "            loading: context.knobs.boolean(label: 'Loading', initialValue: false),",
      '          ),',
      '        ),',
      '      ),',
      '      WidgetbookUseCase(',
      "        name: 'Variants & Appearances',",
      `        builder: (_) => const Center(child: ${magicName}(label: 'Variants')),`,
      '      ),',
      '      WidgetbookUseCase(',
      "        name: 'Sizes & Color Intents',",
      `        builder: (_) => const Center(child: ${magicName}(label: 'Sizes & Colors')),`,
      '      ),',
      '      WidgetbookUseCase(',
      "        name: 'Disabled & Loading States',",
      `        builder: (_) => const Center(child: ${magicName}(disabled: true, loading: true)),`,
      '      ),',
      '      WidgetbookUseCase(',
      "        name: 'Error & Edge Cases',",
      `        builder: (_) => const Center(child: ${magicName}(label: 'Long overflow edge-case label')),`,
      '      ),',
      '      WidgetbookUseCase(',
      "        name: 'Custom Slots & Icons',",
      `        builder: (_) => const Center(child: ${magicName}(child: Icon(Icons.auto_awesome))),`,
      '      ),',
      '      WidgetbookUseCase(',
      "        name: 'Dark Theme Preview',",
      '        builder: (_) => Theme(',
      '          data: ThemeData.dark(useMaterial3: true),',
      `          child: const Center(child: ${magicName}(label: 'Dark Theme')),`,
      '        ),',
      '      ),',
      '    ],',
      '  );',
      '}',
      '',
    ].join('\n')
  );

  tree.write(
    testPath,
    [
      "import 'package:flutter/material.dart';",
      "import 'package:flutter_test/flutter_test.dart';",
      `import 'package:fl_mat/src/${tier}/${snakeName}/magic_${snakeName}.dart';`,
      '',
      'void main() {',
      `  testWidgets('${magicName} renders label, Semantics, and loading state', (tester) async {`,
      '    await tester.pumpWidget(',
      `      const MaterialApp(home: Scaffold(body: ${magicName}(label: 'Ready'))),`,
      '    );',
      "    expect(find.text('Ready'), findsOneWidget);",
      '',
      '    await tester.pumpWidget(',
      `      const MaterialApp(home: Scaffold(body: ${magicName}(loading: true, disabled: true))),`,
      '    );',
      '    expect(find.byType(CircularProgressIndicator), findsOneWidget);',
      '  });',
      '}',
      '',
    ].join('\n')
  );

  const tierBarrel = joinPathFragments(projectRoot, 'lib/src', tier, `${tier}.dart`);
  const exportStmt = `export '${snakeName}/magic_${snakeName}.dart';`;
  const existing = tree.exists(tierBarrel)
    ? (tree.read(tierBarrel, 'utf8') as string)
    : 'library;\n';
  if (!existing.includes(exportStmt)) {
    tree.write(
      tierBarrel,
      `${existing.trimEnd()}\n${exportStmt}\n`
    );
  }

  if (!schema.skipFormat) {
    await formatFiles(tree);
  }
}

export default flComponentGenerator;

export { flComponentGenerator as componentGenerator };
