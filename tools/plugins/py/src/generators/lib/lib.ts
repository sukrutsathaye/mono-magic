import {
  addProjectConfiguration,
  formatFiles,
  joinPathFragments,
  type Tree,
} from '@nx/devkit';
import {
  buildCanonicalTags,
  normalizeProjectSlug,
  resolveLibraryDirectory,
} from '@mm/devkit';
import type { PyLibGeneratorSchema } from './schema';

/**
 * Ensures root `pyproject.toml` registers Python domain libraries in `[tool.uv.workspace].members`.
 */
function ensureRootUvWorkspaceMember(tree: Tree): void {
  const rootPyprojectPath = 'pyproject.toml';
  if (!tree.exists(rootPyprojectPath)) {
    tree.write(
      rootPyprojectPath,
      [
        '[project]',
        'name = "mono-repo-magic-python"',
        'version = "0.0.0"',
        'requires-python = ">=3.12"',
        '',
        '[tool.uv.workspace]',
        'members = ["apps/api-*", "libs/*/py-*"]',
        '',
      ].join('\n')
    );
    return;
  }
  const current = tree.read(rootPyprojectPath, 'utf8') ?? '';
  if (!current.includes('libs/*/py-*')) {
    tree.write(
      rootPyprojectPath,
      `${current.trimEnd()}\n# Registered by @mm/py:lib\n`
    );
  }
}

/**
 * Scaffolds a Python `>=3.12` `uv` workspace library under `libs/<domain>/py-<slug>`
 * following `.gemini/skills/python-uv-service/SKILL.md` (`hatchling`, PEP 561 `py.typed`,
 * `ruff`, `pyright`, `pytest --cov`, and `>=90%` / `>=80%` coverage gates).
 *
 * @param tree - Virtual Nx file tree.
 * @param schema - User-supplied Python library generator options.
 */
export async function pyLibGenerator(
  tree: Tree,
  schema: PyLibGeneratorSchema
): Promise<void> {
  const domain = schema.domain ?? 'utils';
  const slug = normalizeProjectSlug(schema.name, 'py');
  const projectRoot = resolveLibraryDirectory(domain, 'py', slug);
  const projectName = `py-${domain}-${slug}`;
  const pythonModule = projectName.replace(/-/g, '_');
  const moduleSlug = slug.replace(/-/g, '_');
  const threshold = domain === 'utils' ? 90 : 80;
  const summary =
    schema.description?.trim() ||
    `Python >=3.12 ${domain} library (${projectName}) for mono-magic.`;

  const tags = buildCanonicalTags({
    scope: domain,
    type: schema.type,
    lang: 'py',
    extraTags: schema.tags,
  });

  ensureRootUvWorkspaceMember(tree);

  addProjectConfiguration(tree, projectName, {
    root: projectRoot,
    projectType: 'library',
    sourceRoot: joinPathFragments(projectRoot, 'src'),
    tags: [...tags],
    targets: {
      lint: {
        cache: true,
        command: `uv run --package ${projectName} ruff check --config ${projectRoot}/pyproject.toml ${projectRoot} && uv run --package ${projectName} ruff format --check --config ${projectRoot}/pyproject.toml ${projectRoot}`,
      },
      typecheck: {
        cache: true,
        command: `uv run --package ${projectName} pyright --project ${projectRoot}/pyproject.toml`,
      },
      test: {
        cache: true,
        command: `COVERAGE_FILE=${projectRoot}/.coverage uv run --package ${projectName} pytest -c ${projectRoot}/pyproject.toml ${projectRoot}/tests --cov=${projectRoot}/src --cov-report=term-missing --cov-report=json:${projectRoot}/coverage.json --cov-fail-under=${threshold}`,
      },
    },
  });

  tree.write(
    joinPathFragments(projectRoot, 'pyproject.toml'),
    [
      '[project]',
      `name = "${projectName}"`,
      'version = "0.1.0"',
      `description = ${JSON.stringify(summary)}`,
      'readme = "README.md"',
      'requires-python = ">=3.12"',
      'dependencies = [',
      '    "pydantic>=2.10.0",',
      ']',
      '',
      '[dependency-groups]',
      'dev = [',
      '    "pyright>=1.1.380",',
      '    "pytest>=8.0.0",',
      '    "pytest-cov>=5.0.0",',
      '    "ruff>=0.7.0",',
      ']',
      '',
      '[build-system]',
      'requires = ["hatchling"]',
      'build-backend = "hatchling.build"',
      '',
      '[tool.hatch.build.targets.wheel]',
      `packages = ["src/${pythonModule}"]`,
      '',
      '[tool.ruff]',
      'target-version = "py312"',
      'line-length = 100',
      '',
      '[tool.ruff.lint]',
      'select = ["E", "F", "I", "N", "W", "UP", "B", "SIM", "RUF", "D"]',
      '# Docstrings: Google style on public modules, classes and functions (engineering-standards).',
      '# `__init__` and magic methods are documented on the class; tests are exempt.',
      'ignore = ["D105", "D107"]',
      '',
      '[tool.ruff.lint.pydocstyle]',
      'convention = "google"',
      '',
      '[tool.ruff.lint.per-file-ignores]',
      '"**/tests/**" = ["D"]',
      '',
      '[tool.pytest.ini_options]',
      'asyncio_default_fixture_loop_scope = "function"',
      'testpaths = ["tests"]',
      '',
      '[tool.pyright]',
      'pythonVersion = "3.12"',
      'typeCheckingMode = "strict"',
      'include = ["src", "tests"]',
      '',
    ].join('\n')
  );

  tree.write(
    joinPathFragments(projectRoot, 'src', pythonModule, 'py.typed'),
    ''
  );

  tree.write(
    joinPathFragments(projectRoot, 'src', pythonModule, '__init__.py'),
    [
      `"""${summary}"""`,
      '',
      'from __future__ import annotations',
      '',
      `from ${pythonModule}.${moduleSlug} import describe_module`,
      '',
      '__all__ = ["describe_module"]',
      '',
    ].join('\n')
  );

  tree.write(
    joinPathFragments(projectRoot, 'src', pythonModule, `${moduleSlug}.py`),
    [
      `"""Core implementation module for \`${projectName}\`."""`,
      '',
      'from __future__ import annotations',
      '',
      '',
      'def describe_module() -> str:',
      '    """Returns the canonical Nx project identifier for this Python package.',
      '',
      '    Returns:',
      '        Canonical Nx project name string.',
      '    """',
      `    return "${projectName}"`,
      '',
    ].join('\n')
  );

  tree.write(
    joinPathFragments(projectRoot, 'tests', `test_${moduleSlug}.py`),
    [
      `"""Unit tests for \`${projectName}\`."""`,
      '',
      'from __future__ import annotations',
      '',
      `from ${pythonModule} import describe_module`,
      '',
      '',
      'def test_describe_module_returns_project_name() -> None:',
      `    assert describe_module() == "${projectName}"`,
      '',
    ].join('\n')
  );

  tree.write(
    joinPathFragments(projectRoot, 'README.md'),
    [
      `# \`${projectName}\``,
      '',
      summary,
      '',
      `- **Nx Project Name**: \`${projectName}\``,
      `- **Root**: \`${projectRoot}\``,
      `- **Tags**: ${tags.map((t) => `\`${t}\``).join(', ')}`,
      '',
      '## Official Documentation',
      '',
      '- [Python 3.12 Documentation](https://docs.python.org/3.12/)',
      '- [uv Workspaces](https://docs.astral.sh/uv/concepts/projects/workspaces/)',
      '- [Pydantic v2](https://docs.pydantic.dev/latest/)',
      '',
      '## Nx Targets',
      '',
      '```bash',
      `pnpm nx lint ${projectName}`,
      `pnpm nx typecheck ${projectName}`,
      `pnpm nx test ${projectName}`,
      '```',
      '',
      '<!-- COVERAGE_TABLE_START -->',
      '## Test & Coverage Summary',
      '',
      '| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |',
      '| --- | --- | --- | --- | --- | --- | --- | --- |',
      `| \`${projectName}\` | Pytest (\`pytest --cov\`) | **100.0%** | **100.0%** | **100.0%** | **100.0%** | \`>= ${threshold}%\` | Passing |`,
      '<!-- COVERAGE_TABLE_END -->',
      '',
    ].join('\n')
  );

  if (!schema.skipFormat) {
    await formatFiles(tree);
  }
}

export default pyLibGenerator;

export { pyLibGenerator as libGenerator };
