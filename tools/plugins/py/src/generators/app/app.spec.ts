import { readProjectConfiguration } from '@nx/devkit';
import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import { describe, expect, it } from 'vitest';
import { pyServiceGenerator } from './app';

describe('pyServiceGenerator', () => {
  it('scaffolds a FastAPI microservice with lifespan AppState and httpx ASGI tests', async () => {
    const tree = createTreeWithEmptyWorkspace();
    tree.write('.gitignore', 'node_modules\n');

    await pyServiceGenerator(tree, {
      name: 'pose-coach',
      skipFormat: true,
    });

    const cfg = readProjectConfiguration(tree, 'api-pose-coach');
    expect(cfg.root).toBe('apps/api-pose-coach');
    expect(cfg.tags).toEqual([
      'scope:app',
      'type:app',
      'lang:py',
      'framework:fastapi',
    ]);
    expect(cfg.targets?.serve?.command).toContain('--port 8000');

    const mainPy = tree.read(
      'apps/api-pose-coach/src/api_pose_coach/main.py',
      'utf8'
    );
    expect(mainPy).toContain('class AppState:');
    expect(mainPy).toContain('async def lifespan');

    const pyproject = tree.read('apps/api-pose-coach/pyproject.toml', 'utf8');
    expect(pyproject).toContain('"SIM", "RUF", "D"]');
    expect(pyproject).toContain('convention = "google"');
  });

  it('normalizes api- prefix, custom port, description, tags, and formatting', async () => {
    const tree = createTreeWithEmptyWorkspace();
    tree.write('.gitignore', 'node_modules\n');

    await pyServiceGenerator(tree, {
      name: 'api-claims-engine',
      port: 8123,
      description: 'BPMN claims engine service.',
      tags: 'domain:claims',
    });

    const cfg = readProjectConfiguration(tree, 'api-claims-engine');
    expect(cfg.targets?.serve?.command).toContain('--port 8123');
    expect(cfg.tags).toContain('domain:claims');
  });
});
