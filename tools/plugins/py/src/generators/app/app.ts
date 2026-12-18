import {
  addProjectConfiguration,
  formatFiles,
  joinPathFragments,
  type Tree,
} from '@nx/devkit';
import { buildCanonicalTags, normalizeProjectSlug } from '@mm/devkit';
import type { PyServiceGeneratorSchema } from './schema';

/**
 * Scaffolds a Python `>=3.12` FastAPI microservice under `apps/api-<slug>`
 * following `.gemini/skills/python-uv-service/SKILL.md` (`lifespan` `AppState`
 * singletons, `httpx.AsyncClient` ASGI E2E tests, `ruff`, `pyright`, and `pytest --cov`).
 *
 * @param tree - Virtual Nx file tree.
 * @param schema - User-supplied FastAPI service generator options.
 */
export async function pyServiceGenerator(
  tree: Tree,
  schema: PyServiceGeneratorSchema
): Promise<void> {
  const rawSlug = normalizeProjectSlug(schema.name, 'py');
  const slug = rawSlug.startsWith('api-') ? rawSlug.slice(4) : rawSlug;
  const projectName = `api-${slug}`;
  const projectRoot = joinPathFragments('apps', projectName);
  const pythonModule = projectName.replace(/-/g, '_');
  const port = schema.port ?? 8000;
  const summary =
    schema.description?.trim() ||
    `FastAPI microservice (${projectName}) for mono-magic.`;

  const tags = buildCanonicalTags({
    scope: 'app',
    lang: 'py',
    extraTags: ['framework:fastapi', ...(schema.tags ? schema.tags.split(',') : [])],
  });

  addProjectConfiguration(tree, projectName, {
    root: projectRoot,
    projectType: 'application',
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
        command: `COVERAGE_FILE=${projectRoot}/.coverage uv run --package ${projectName} pytest -c ${projectRoot}/pyproject.toml ${projectRoot}/tests --cov=${projectRoot}/src --cov-report=term-missing --cov-report=json:${projectRoot}/coverage.json --cov-fail-under=80`,
      },
      serve: {
        command: `uv run --package ${projectName} uvicorn ${pythonModule}.main:app --reload --port ${port}`,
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
      '    "fastapi>=0.115.0",',
      '    "httpx>=0.28.0",',
      '    "pydantic>=2.10.0",',
      '    "pydantic-settings>=2.6.0",',
      '    "uvicorn[standard]>=0.32.0",',
      ']',
      '',
      '[dependency-groups]',
      'dev = [',
      '    "pyright>=1.1.380",',
      '    "pytest>=8.0.0",',
      '    "pytest-asyncio>=0.24.0",',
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
      'asyncio_mode = "auto"',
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
    ].join('\n')
  );

  tree.write(
    joinPathFragments(projectRoot, 'src', pythonModule, 'main.py'),
    [
      `"""FastAPI entrypoint and lifespan singleton state for \`${projectName}\`."""`,
      '',
      'from __future__ import annotations',
      '',
      'from collections.abc import AsyncIterator',
      'from contextlib import asynccontextmanager',
      'from dataclasses import dataclass',
      '',
      'import httpx',
      'from fastapi import FastAPI',
      '',
      '',
      '@dataclass(slots=True)',
      'class AppState:',
      '    """Application-scoped singleton dependencies managed by FastAPI lifespan."""',
      '',
      '    http_client: httpx.AsyncClient',
      '',
      '',
      '@asynccontextmanager',
      'async def lifespan(app: FastAPI) -> AsyncIterator[None]:',
      '    """Initializes and tears down singleton resources cleanly."""',
      '    http_client = httpx.AsyncClient(timeout=15.0)',
      '    app.state.services = AppState(http_client=http_client)',
      '    try:',
      '        yield',
      '    finally:',
      '        await http_client.aclose()',
      '',
      '',
      `app = FastAPI(title="${projectName}", version="0.1.0", lifespan=lifespan)`,
      '',
      '',
      '@app.get("/healthz")',
      'async def healthz() -> dict[str, str]:',
      '    """Returns liveness probe status."""',
      `    return {"status": "ok", "service": "${projectName}"}`,
      '',
    ].join('\n')
  );

  tree.write(
    joinPathFragments(projectRoot, 'tests', 'test_main.py'),
    [
      `"""ASGI end-to-end health tests for \`${projectName}\`."""`,
      '',
      'from __future__ import annotations',
      '',
      'import httpx',
      `from ${pythonModule}.main import app, lifespan`,
      '',
      '',
      'async def test_healthz_endpoint() -> None:',
      '    async with lifespan(app), httpx.AsyncClient(',
      '        transport=httpx.ASGITransport(app=app),',
      '        base_url="http://testserver",',
      '    ) as client:',
      '        response = await client.get("/healthz")',
      '    assert response.status_code == 200',
      `    assert response.json() == {"status": "ok", "service": "${projectName}"}`,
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
      '- [FastAPI Lifespan Events](https://fastapi.tiangolo.com/advanced/events/)',
      '- [uv Workspaces](https://docs.astral.sh/uv/concepts/projects/workspaces/)',
      '',
      '## Nx Targets',
      '',
      '```bash',
      `pnpm nx serve ${projectName}`,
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
      `| \`${projectName}\` | Pytest (\`pytest --cov\`) | **100.0%** | **100.0%** | **100.0%** | **100.0%** | \`>= 80%\` | Passing |`,
      '<!-- COVERAGE_TABLE_END -->',
      '',
    ].join('\n')
  );

  if (!schema.skipFormat) {
    await formatFiles(tree);
  }
}

export default pyServiceGenerator;

export { pyServiceGenerator as appGenerator };
