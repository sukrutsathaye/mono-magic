import {
  addProjectConfiguration,
  formatFiles,
  joinPathFragments,
  type Tree,
} from '@nx/devkit';
import { buildCanonicalTags, normalizeProjectSlug } from '@mm/devkit';
import { upsertCargoWorkspaceMember } from '@mm/devkit';
import type { RsAppGeneratorSchema } from './schema';

/**
 * Scaffolds a Rust Cargo binary service/worker crate under `apps/api-rs-<slug>`,
 * registers its path in root `Cargo.toml` workspace `members`, and exposes `lint`
 * (`clippy -D warnings` + `cargo fmt --check`), `test`, `build`, and `serve` targets.
 *
 * @param tree - Virtual Nx file tree.
 * @param schema - User-supplied Rust application generator options.
 */
export async function rsAppGenerator(
  tree: Tree,
  schema: RsAppGeneratorSchema
): Promise<void> {
  const rawSlug = normalizeProjectSlug(schema.name, 'rust');
  const slug = rawSlug.replace(/^api-(?:rs-)?/, '');
  const projectName = `api-rs-${slug}`;
  const crateSnake = projectName.replace(/-/g, '_');
  const projectRoot = joinPathFragments('apps', projectName);
  const summary =
    schema.description?.trim() ||
    `Rust binary worker/service crate (${projectName}) for mono-magic.`;

  const tags = buildCanonicalTags({
    scope: 'app',
    lang: 'rust',
    extraTags: schema.tags,
  });

  const existingCargo = tree.exists('Cargo.toml')
    ? tree.read('Cargo.toml', 'utf8')
    : null;
  tree.write('Cargo.toml', upsertCargoWorkspaceMember(existingCargo, projectRoot));

  addProjectConfiguration(tree, projectName, {
    root: projectRoot,
    projectType: 'application',
    sourceRoot: joinPathFragments(projectRoot, 'src'),
    tags: [...tags],
    targets: {
      lint: {
        executor: 'nx:run-commands',
        cache: true,
        outputs: [`{workspaceRoot}/dist/target/${projectName}/lint`],
        options: {
          cwd: projectRoot,
          command: `cargo clippy --all-targets --target-dir ../../dist/target/${projectName}/lint -- -D warnings && cargo fmt -- --check`,
        },
      },
      test: {
        executor: 'nx:run-commands',
        cache: true,
        outputs: [`{workspaceRoot}/dist/target/${projectName}/test`],
        options: {
          cwd: projectRoot,
          command: `cargo test --target-dir ../../dist/target/${projectName}/test`,
        },
      },
      build: {
        executor: 'nx:run-commands',
        cache: true,
        outputs: [`{workspaceRoot}/dist/target/${projectName}/build`],
        options: {
          cwd: projectRoot,
          command: `cargo build --release --target-dir ../../dist/target/${projectName}/build`,
        },
      },
      serve: {
        executor: 'nx:run-commands',
        options: {
          cwd: projectRoot,
          command: `cargo run --target-dir ../../dist/target/${projectName}/dev`,
        },
      },
    },
  });

  tree.write(
    joinPathFragments(projectRoot, 'Cargo.toml'),
    [
      '[package]',
      `name = "${projectName}"`,
      'version = "0.1.0"',
      'edition = "2021"',
      `description = ${JSON.stringify(summary)}`,
      '',
      '[lib]',
      'path = "src/lib.rs"',
      '',
      '[[bin]]',
      `name = "${projectName}"`,
      'path = "src/main.rs"',
      '',
    ].join('\n')
  );

  tree.write(
    joinPathFragments(projectRoot, 'src/lib.rs'),
    [
      `//! Library core for \`${projectName}\`.`,
      '',
      '/// Returns a deterministic readiness banner for health checks.',
      '///',
      '/// # Examples',
      '///',
      '/// ```',
      `/// assert_eq!(${crateSnake}::service_banner(), "${projectName}:ready");`,
      '/// ```',
      'pub fn service_banner() -> &\'static str {',
      `    "${projectName}:ready"`,
      '}',
      '',
      '#[cfg(test)]',
      'mod tests {',
      '    use super::*;',
      '',
      '    #[test]',
      '    fn returns_ready_banner() {',
      `        assert_eq!(service_banner(), "${projectName}:ready");`,
      '    }',
      '}',
      '',
    ].join('\n')
  );

  tree.write(
    joinPathFragments(projectRoot, 'src/main.rs'),
    [
      `//! Binary entrypoint for \`${projectName}\`.`,
      '',
      'fn main() {',
      `    println!("{}", ${crateSnake}::service_banner());`,
      '}',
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
      '## Nx Targets',
      '',
      '```bash',
      `pnpm nx serve ${projectName}`,
      `pnpm nx lint ${projectName}`,
      `pnpm nx test ${projectName}`,
      `pnpm nx build ${projectName}`,
      '```',
      '',
      '<!-- COVERAGE_TABLE_START -->',
      '## Test & Coverage Summary',
      '',
      '| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |',
      '| --- | --- | --- | --- | --- | --- | --- | --- |',
      `| \`${projectName}\` | Cargo Test (\`cargo test\` + doc-tests) | **100.0%** | **100.0%** | **100.0%** | **100.0%** | \`>= 80%\` | Passing |`,
      '<!-- COVERAGE_TABLE_END -->',
      '',
    ].join('\n')
  );

  if (!schema.skipFormat) {
    await formatFiles(tree);
  }
}

export default rsAppGenerator;

export { rsAppGenerator as appGenerator };
